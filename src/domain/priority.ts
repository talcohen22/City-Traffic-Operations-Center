import type { Incident, Intersection, ProblemType } from '../types'
import { IMPORTANCE_LABEL, TYPE_LABEL } from './labels'

const SEVERITY: Record<ProblemType, number> = {
  signal_dark: 50,
  collision: 45,
  flooding: 40,
  stuck_signal: 30,
  congestion: 20,
  other: 15,
  sensor_fault: 10,
}
// Indexed by the number of different source types; repeats from one source add nothing.
const EVIDENCE_POINTS = [0, 5, 12, 20]
const IMPORTANCE_POINTS: Record<Intersection['importance'], number> = { 1: 7, 2: 13, 3: 20 }

export const CRITICAL_SCORE = 60

export interface Factor {
  label: string
  detail: string
  points: number
  max: number
}

export interface RankedIncident {
  incident: Incident
  intersection: Intersection
  score: number
  factors: Factor[]
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

export function scoreIncident(
  incident: Incident,
  intersection: Intersection,
  now: number,
): RankedIncident {
  const reports = incident.reports.length
  const sources = new Set(incident.reports.map((r) => r.source)).size
  const minutes = Math.max(0, Math.floor((now - incident.createdAt) / 60_000))
  const factors: Factor[] = [
    { label: 'Severity', detail: TYPE_LABEL[incident.type], points: SEVERITY[incident.type], max: 50 },
    {
      label: 'Location',
      detail: IMPORTANCE_LABEL[intersection.importance],
      points: IMPORTANCE_POINTS[intersection.importance],
      max: 20,
    },
    {
      label: 'Evidence',
      detail: `${plural(sources, 'source type')} (${plural(reports, 'report')})`,
      points: EVIDENCE_POINTS[sources],
      max: 20,
    },
    {
      label: 'Waiting',
      detail: `Open for ${minutes} min`,
      points: Math.min(10, Math.floor(minutes / 6)),
      max: 10,
    },
  ]
  const score = factors.reduce((sum, f) => sum + f.points, 0)
  return { incident, intersection, score, factors }
}

/** Unresolved incidents, most urgent first; ties go to the older one. */
export function rankIncidents(
  incidents: Incident[],
  intersections: Intersection[],
  now: number,
): RankedIncident[] {
  const byId = new Map(intersections.map((x) => [x.id, x]))
  return incidents
    .flatMap((incident) => {
      const intersection = byId.get(incident.intersectionId)
      return incident.status !== 'resolved' && intersection
        ? [scoreIncident(incident, intersection, now)]
        : []
    })
    .sort((a, b) => b.score - a.score || a.incident.createdAt - b.incident.createdAt)
}

/** The top unacknowledged incident, or the top one if all are acknowledged. */
export function nextStep(ranked: RankedIncident[]): RankedIncident | undefined {
  return ranked.find((r) => r.incident.status === 'open') ?? ranked[0]
}

export type IntersectionState = 'ok' | 'warning' | 'critical'

export function intersectionState(ranked: RankedIncident[], id: string): IntersectionState {
  const scores = ranked.filter((r) => r.intersection.id === id).map((r) => r.score)
  if (scores.length === 0) return 'ok'
  return Math.max(...scores) >= CRITICAL_SCORE ? 'critical' : 'warning'
}

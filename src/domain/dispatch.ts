import type { AppState, Incident, Job, ProblemType, Skill, Technician } from '../types'
import { distance } from './route'

export const REQUIRED_SKILL: Record<ProblemType, Skill> = {
  signal_dark: 'electrical',
  collision: 'road',
  flooding: 'drainage',
  stuck_signal: 'signals',
  congestion: 'signals',
  sensor_fault: 'sensors',
  other: 'road',
}

export const isActiveJob = (job: Job) => job.status !== 'fixed' && job.status !== 'cancelled'

export function isOnShift(tech: Technician, now: number): boolean {
  const hour = new Date(now).getHours()
  const { shiftStart: start, shiftEnd: end } = tech
  // A shift such as 22:00-06:00 crosses midnight.
  return start < end ? hour >= start && hour < end : hour >= start || hour < end
}

const clock = (hour: number) => `${String(hour).padStart(2, '0')}:00`
export const shiftLabel = (t: Technician) => `${clock(t.shiftStart)}–${clock(t.shiftEnd)}`

export interface Candidate {
  technician: Technician
  available: boolean
  distance: number
  reason: string
}

/** Available technicians first, nearest first; each with the reason. */
export function rankTechnicians(incident: Incident, state: AppState, now: number): Candidate[] {
  const skill = REQUIRED_SKILL[incident.type]
  return state.technicians
    .map((technician) => {
      const blocks = distance(technician.locationId, incident.intersectionId)
      const busy = state.jobs.find((j) => j.technicianId === technician.id && isActiveJob(j))
      const busyAt = state.incidents.find((i) => i.id === busy?.incidentId)?.intersectionId
      const problems = [
        !technician.skills.includes(skill) && `No ${skill} skill`,
        !isOnShift(technician, now) && `Off shift (works ${shiftLabel(technician)})`,
        busy && `Busy at ${busyAt ?? 'another job'}`,
      ].filter(Boolean)
      return {
        technician,
        available: problems.length === 0,
        distance: blocks,
        reason: problems.length
          ? problems.join(' · ')
          : `Has ${skill} skill · on shift · free · ${blocks} block${blocks === 1 ? '' : 's'} away`,
      }
    })
    .sort((a, b) => Number(b.available) - Number(a.available) || a.distance - b.distance)
}

/** Why this assignment is not allowed, or undefined when it is. */
export function dispatchError(
  state: AppState,
  incidentId: string,
  technicianId: string,
  now: number,
): string | undefined {
  const incident = state.incidents.find((i) => i.id === incidentId)
  if (!incident || incident.status === 'resolved') return 'This alert has already been resolved.'
  if (state.jobs.some((j) => j.incidentId === incidentId && isActiveJob(j)))
    return 'A technician is already assigned to this alert.'
  const candidate = rankTechnicians(incident, state, now).find((c) => c.technician.id === technicianId)
  if (!candidate) return 'Technician not found.'
  return candidate.available ? undefined : `${candidate.technician.name}: ${candidate.reason}.`
}

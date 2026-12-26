import { describe, expect, it } from 'vitest'
import { createSeed, INTERSECTIONS } from '../data/seed'
import type { Incident, Report } from '../types'
import { filterAlerts } from './filter'
import { addReport } from './merge'
import { intersectionState, nextStep, rankIncidents, scoreIncident } from './priority'
import { validateReport } from './validate'

const NOW = 1_800_000_000_000
const report = (over: Partial<Report> = {}): Report => ({
  id: Math.random().toString(36),
  intersectionId: 'A1',
  type: 'collision',
  source: 'driver',
  at: NOW,
  ...over,
})
const build = (...reports: Report[]) =>
  reports.reduce<Incident[]>((list, r) => addReport(list, r).incidents, [])

describe('merging', () => {
  it('merges the same problem from different sources', () => {
    const list = build(report(), report({ source: 'sensor', at: NOW + 60_000 }))
    expect(list).toHaveLength(1)
    expect(list[0].reports).toHaveLength(2)
  })
  it('keeps different types and places apart', () => {
    expect(build(report(), report({ type: 'flooding' }), report({ intersectionId: 'A2' }))).toHaveLength(3)
  })
  it('merges into an unresolved incident however old it is', () => {
    expect(build(report(), report({ at: NOW + 24 * 3_600_000 }))).toHaveLength(1)
  })
  it('never merges "other"', () => {
    expect(build(report({ type: 'other' }), report({ type: 'other' }))).toHaveLength(2)
  })
  it('opens a new incident once resolved', () => {
    const [first] = build(report())
    expect(addReport([{ ...first, status: 'resolved' }], report()).merged).toBe(false)
  })
})

describe('priority', () => {
  it('adds up the explained factors', () => {
    const [incident] = build(report(), report({ source: 'sensor' }))
    const result = scoreIncident(incident, INTERSECTIONS[0], NOW + 12 * 60_000)
    expect(result.factors.map((f) => f.points)).toEqual([45, 7, 12, 2])
    expect(result.score).toBe(66)
  })
  it('caps evidence and waiting', () => {
    const [incident] = build(...Array.from({ length: 30 }, () => report()))
    const result = scoreIncident(incident, INTERSECTIONS[0], NOW + 10 * 3_600_000)
    expect(result.factors.slice(2).map((f) => f.points)).toEqual([5, 10])
  })
  it('does not let a noisy sensor outrank a collision', () => {
    const noise = Array.from({ length: 4 }, () =>
      report({ intersectionId: 'C4', type: 'sensor_fault', source: 'sensor', at: NOW - 3_600_000 }),
    )
    const ranked = rankIncidents(build(...noise, report()), INTERSECTIONS, NOW)
    expect(ranked[0].incident.type).toBe('collision')
  })
  it('puts the older incident first on a tie', () => {
    const list = build(report({ at: NOW + 1000 }), report({ intersectionId: 'A2' }))
    expect(rankIncidents(list, INTERSECTIONS, NOW + 2000)[0].intersection.id).toBe('A2')
  })
  it('skips acknowledged incidents for the next step, unless nothing else is left', () => {
    const list = createSeed(NOW).incidents
    const ranked = rankIncidents(list, INTERSECTIONS, NOW)
    expect(nextStep(ranked)?.intersection.id).toBe('C4')
    const acked = list.filter((i) => i.status !== 'resolved').map((i) => ({ ...i, status: 'acknowledged' as const }))
    expect(nextStep(rankIncidents(acked, INTERSECTIONS, NOW))?.intersection.id).toBe('C4')
    expect(nextStep([])).toBeUndefined()
  })
  it('derives the intersection state', () => {
    const ranked = rankIncidents(createSeed(NOW).incidents, INTERSECTIONS, NOW)
    expect(intersectionState(ranked, 'C4')).toBe('critical')
    expect(intersectionState(ranked, 'A8')).toBe('warning')
    expect(intersectionState(ranked, 'B1')).toBe('ok')
  })
})

describe('filters', () => {
  it('filters by severity and acknowledgement together', () => {
    const ranked = rankIncidents(createSeed(NOW).incidents, INTERSECTIONS, NOW)
    const ids = (...args: Parameters<typeof filterAlerts>) => filterAlerts(...args).map((r) => r.intersection.id)
    expect(ids(ranked, { level: 'all', status: 'all' })).toHaveLength(ranked.length)
    expect(ids(ranked, { level: 'all', status: 'acknowledged' })).toEqual(['D4'])
    expect(ids(ranked, { level: 'critical', status: 'acknowledged' })).toEqual([])
    expect(ids(ranked, { level: 'warning', status: 'open' })).not.toContain('C4')
  })
})

describe('input checks', () => {
  it('requires every field and a note for "other"', () => {
    expect(Object.keys(validateReport({ intersectionId: '', type: '', source: '', note: '' }))).toHaveLength(3)
    expect(validateReport({ intersectionId: 'A1', type: 'other', source: 'driver', note: ' ' }).note).toBeDefined()
  })
})

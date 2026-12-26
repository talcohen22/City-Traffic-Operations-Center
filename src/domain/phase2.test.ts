import { describe, expect, it } from 'vitest'
import { createSeed, INTERSECTIONS } from '../data/seed'
import { parseState } from '../data/storage'
import type { AppState, Technician } from '../types'
import { dispatchError, isOnShift, rankTechnicians } from './dispatch'
import { change, dailyMetrics, median, weekComparison } from './metrics'
import { describeChange } from './notices'
import { rankIncidents } from './priority'
import { reducer } from './reducer'
import { route, routeProblems } from './route'

const NOW = new Date(2026, 5, 10, 12, 0).getTime()
const seed = createSeed(NOW)
const at = (state: AppState, place: string) =>
  state.incidents.find((i) => i.intersectionId === place && i.status !== 'resolved')!
const dispatch = (state: AppState, place: string, technicianId: string) =>
  reducer(state, { kind: 'dispatch', jobId: 'j1', incidentId: at(state, place).id, technicianId, at: NOW })
const advance = (state: AppState) => reducer(state, { kind: 'advance', jobId: 'j1', at: NOW })

describe('dispatch', () => {
  it('puts the nearest qualified technician first and explains the others', () => {
    const list = rankTechnicians(at(seed, 'C4'), seed, NOW)
    expect(list[0].technician.name).toBe('Dana Levi')
    expect(list.filter((c) => c.available)).toHaveLength(2)
    expect(list.find((c) => c.technician.id === 't6')!.reason).toContain('Off shift')
    expect(list.find((c) => c.technician.id === 't2')!.reason).toContain('Busy at D4')
  })
  it('handles shifts that cross midnight', () => {
    const night = { shiftStart: 22, shiftEnd: 6 } as Technician
    const hour = (h: number) => new Date(2026, 5, 10, h).getTime()
    expect([23, 3, 12].map((h) => isOnShift(night, hour(h)))).toEqual([true, true, false])
  })
  it('allows one active job per alert and per technician', () => {
    const state = dispatch(seed, 'C4', 't1')
    expect(at(state, 'C4').status).toBe('acknowledged')
    expect(dispatchError(state, at(state, 'C4').id, 't4', NOW)).toContain('already assigned')
    expect(dispatchError(state, at(state, 'A4').id, 't1', NOW)).toContain('Busy at C4')
  })
  it('moves the technician and resolves the alert when fixed', () => {
    let state = advance(advance(dispatch(seed, 'C4', 't1')))
    expect(state.technicians[0].locationId).toBe('C4')
    const id = at(state, 'C4').id
    state = advance(state)
    expect(state.incidents.find((i) => i.id === id)!.status).toBe('resolved')
    expect(state.jobs.find((j) => j.id === 'j1')!.status).toBe('fixed')
    expect(advance(state)).toBe(state)
  })
  it('cancels the job when the operator resolves the alert', () => {
    const state = dispatch(seed, 'C4', 't1')
    const after = reducer(state, { kind: 'resolve', incidentId: at(state, 'C4').id, at: NOW })
    expect(after.jobs.find((j) => j.id === 'j1')!.status).toBe('cancelled')
    expect(describeChange(state, after)).toContain('cancelled')
  })
})

describe('shifts and notes', () => {
  it('has someone on shift for every skill at every hour, whenever first loaded', () => {
    const hour = (h: number) => new Date(2026, 5, 10, h).getTime()
    for (let first = 0; first < 24; first++) {
      const { technicians } = createSeed(hour(first))
      for (let h = 0; h < 24; h++) {
        const skills = technicians.filter((t) => isOnShift(t, hour(h))).flatMap((t) => t.skills)
        expect(new Set(skills).size).toBe(5)
      }
    }
  })
  it('passes the technician note to the operator', () => {
    const state = dispatch(seed, 'C4', 't1')
    const after = reducer(state, { kind: 'advance', jobId: 'j1', note: 'Fuse blown', at: NOW })
    expect(describeChange(state, after)).toContain('Note: Fuse blown')
  })
})

describe('route', () => {
  it('goes along the street, then the avenue', () => {
    expect(route('A1', 'C3')).toEqual(['A1', 'A2', 'A3', 'B3', 'C3'])
    expect(route('B2', 'B2')).toEqual(['B2'])
  })
  it('lists problems in travel order without sensor faults', () => {
    const ranked = rankIncidents(seed.incidents, INTERSECTIONS, NOW)
    expect(routeProblems(ranked, route('A8', 'A1')).map((r) => r.intersection.id)).toEqual(['A4'])
  })
})

describe('metrics', () => {
  it('takes the median and leaves a gap for no data', () => {
    expect(median([3, 1, 2])).toBe(2)
    expect(median([4, 1])).toBe(2.5)
    expect(dailyMetrics([], NOW)[0]).toMatchObject({ count: 0, ackMinutes: null })
    expect(change(5, null)).toBeNull()
  })
  it('shows the sample team improving', () => {
    const { current, previous } = weekComparison(seed.incidents, NOW)
    expect(current.ackMinutes!).toBeLessThan(previous.ackMinutes!)
    expect(current.resolveMinutes!).toBeLessThan(previous.resolveMinutes!)
    expect(dailyMetrics(seed.incidents, NOW)).toHaveLength(14)
  })
})

describe('storage', () => {
  it('accepts the sample data and rejects damaged data', () => {
    expect(parseState(JSON.stringify(seed))).not.toBeNull()
    expect(parseState('[]')).toBeNull()
    expect(parseState('{"incidents":[],"jobs":[null],"technicians":[]}')).toBeNull()
  })
})

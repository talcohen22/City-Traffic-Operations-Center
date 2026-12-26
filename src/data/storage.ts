import { JOB_STATUSES, PROBLEM_TYPES, SKILLS, SOURCES, type AppState, type Incident, type Job, type Technician } from '../types'
import { createSeed } from './seed'

export const STORAGE_KEY = 'traffic-ops.state.v2'

const isText = (v: unknown) => typeof v === 'string'
const isNumber = (v: unknown) => typeof v === 'number'

const isIncident = (value: unknown): boolean => {
  const i = value as Incident
  return (
    !!i &&
    isText(i.id) &&
    isText(i.intersectionId) &&
    isNumber(i.createdAt) &&
    PROBLEM_TYPES.includes(i.type) &&
    ['open', 'acknowledged', 'resolved'].includes(i.status) &&
    Array.isArray(i.reports) &&
    i.reports.length > 0 &&
    i.reports.every((r) => !!r && isNumber(r.at) && SOURCES.includes(r.source))
  )
}

const isJob = (value: unknown): boolean => {
  const j = value as Job
  return !!j && isText(j.id) && isText(j.incidentId) && isText(j.technicianId) && JOB_STATUSES.includes(j.status)
}

const isTechnician = (value: unknown): boolean => {
  const t = value as Technician
  return (
    !!t &&
    isText(t.id) &&
    isText(t.name) &&
    isText(t.locationId) &&
    isNumber(t.shiftStart) &&
    isNumber(t.shiftEnd) &&
    Array.isArray(t.skills) &&
    t.skills.every((s) => SKILLS.includes(s))
  )
}

export function parseState(raw: string): AppState | null {
  try {
    const data = JSON.parse(raw) as AppState
    const valid =
      Array.isArray(data?.incidents) &&
      data.incidents.every(isIncident) &&
      Array.isArray(data.jobs) &&
      data.jobs.every(isJob) &&
      Array.isArray(data.technicians) &&
      data.technicians.every(isTechnician)
    return valid ? data : null
  } catch {
    return null
  }
}

export function loadState(now: number): { state: AppState; warning?: string } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw === null) return { state: createSeed(now) }
    const state = parseState(raw)
    return state
      ? { state }
      : { state: createSeed(now), warning: 'Saved data was damaged, so sample data was loaded instead.' }
  } catch {
    return {
      state: createSeed(now),
      warning: 'Browser storage is unavailable. Changes will be lost when you close this page.',
    }
  }
}

/** Returns false when the browser refuses to store the data. */
export function saveState(state: AppState): boolean {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return true
  } catch {
    return false
  }
}

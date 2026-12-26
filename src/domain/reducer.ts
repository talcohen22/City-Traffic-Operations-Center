import type { AppState, Incident, JobStatus, Report } from '../types'
import { dispatchError, isActiveJob } from './dispatch'
import { addReport } from './merge'

type Action =
  | { kind: 'report'; report: Report }
  | { kind: 'acknowledge'; incidentId: string; at: number }
  | { kind: 'resolve'; incidentId: string; at: number }
  | { kind: 'dispatch'; jobId: string; incidentId: string; technicianId: string; at: number }
  | { kind: 'advance'; jobId: string; note?: string; at: number }
  | { kind: 'sync'; state: AppState }

export const NEXT_STATUS: Partial<Record<JobStatus, JobStatus>> = {
  assigned: 'en_route',
  en_route: 'on_site',
  on_site: 'fixed',
}

const acknowledge = (i: Incident, at: number): Incident =>
  i.status === 'open' ? { ...i, status: 'acknowledged', acknowledgedAt: at } : i

const updateIncident = (state: AppState, id: string, change: (i: Incident) => Incident): AppState => ({
  ...state,
  incidents: state.incidents.map((i) => (i.id === id ? change(i) : i)),
})

const resolve = (state: AppState, id: string, at: number) =>
  updateIncident(state, id, (i) =>
    i.status === 'resolved'
      ? i
      : { ...i, status: 'resolved', acknowledgedAt: i.acknowledgedAt ?? at, resolvedAt: at },
  )

export function reducer(state: AppState, action: Action): AppState {
  switch (action.kind) {
    case 'report':
      return { ...state, incidents: addReport(state.incidents, action.report).incidents }
    case 'acknowledge':
      return updateIncident(state, action.incidentId, (i) => acknowledge(i, action.at))
    case 'resolve': {
      const next = resolve(state, action.incidentId, action.at)
      return {
        ...next,
        jobs: next.jobs.map((j) =>
          j.incidentId === action.incidentId && isActiveJob(j)
            ? { ...j, status: 'cancelled', updatedAt: action.at }
            : j,
        ),
      }
    }
    case 'dispatch': {
      const { jobId, incidentId, technicianId, at } = action
      if (dispatchError(state, incidentId, technicianId, at)) return state
      const next = updateIncident(state, incidentId, (i) => acknowledge(i, at))
      return {
        ...next,
        jobs: [
          ...next.jobs,
          { id: jobId, incidentId, technicianId, status: 'assigned', assignedAt: at, updatedAt: at },
        ],
      }
    }
    case 'advance': {
      const job = state.jobs.find((j) => j.id === action.jobId)
      const status = job && NEXT_STATUS[job.status]
      if (!job || !status) return state
      const updated = { ...job, status, updatedAt: action.at, note: action.note ?? job.note }
      let next: AppState = { ...state, jobs: state.jobs.map((j) => (j.id === job.id ? updated : j)) }
      const place = state.incidents.find((i) => i.id === job.incidentId)?.intersectionId
      if (status === 'on_site' && place) {
        next = {
          ...next,
          technicians: next.technicians.map((t) =>
            t.id === job.technicianId ? { ...t, locationId: place } : t,
          ),
        }
      }
      return status === 'fixed' ? resolve(next, job.incidentId, action.at) : next
    }
    case 'sync':
      return action.state
  }
}

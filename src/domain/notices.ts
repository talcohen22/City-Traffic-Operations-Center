import type { AppState } from '../types'
import { JOB_LABEL, TYPE_LABEL } from './labels'

/** One line describing what another tab changed, newest kind of news first. */
export function describeChange(before: AppState, after: AppState): string | undefined {
  const old = new Map(before.incidents.map((i) => [i.id, i]))
  const added = after.incidents.find((i) => !old.has(i.id))
  if (added) return `New alert: ${TYPE_LABEL[added.type]} at ${added.intersectionId}.`

  for (const job of after.jobs) {
    if (before.jobs.find((j) => j.id === job.id)?.status === job.status) continue
    const name = after.technicians.find((t) => t.id === job.technicianId)?.name
    const place = after.incidents.find((i) => i.id === job.incidentId)?.intersectionId
    return `Job update: ${name}, ${JOB_LABEL[job.status].toLowerCase()} (${place}).${job.note ? ` Note: ${job.note}` : ''}`
  }

  for (const incident of after.incidents) {
    const prev = old.get(incident.id)
    if (!prev) continue
    if (incident.reports.length > prev.reports.length)
      return `New report on the ${TYPE_LABEL[incident.type].toLowerCase()} alert at ${incident.intersectionId}.`
    if (incident.status !== prev.status)
      return `Alert at ${incident.intersectionId} is now ${incident.status}.`
  }
  return undefined
}

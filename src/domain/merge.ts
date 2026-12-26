import type { Incident, Report } from '../types'

export const lastReportAt = (incident: Incident) =>
  Math.max(...incident.reports.map((r) => r.at))

function findDuplicate(incidents: Incident[], report: Report): Incident | undefined {
  if (report.type === 'other') return undefined
  return incidents.find(
    (i) =>
      i.status !== 'resolved' &&
      i.intersectionId === report.intersectionId &&
      i.type === report.type,
  )
}

/** Attaches the report to the matching incident, or opens a new one. */
export function addReport(incidents: Incident[], report: Report) {
  const match = findDuplicate(incidents, report)
  if (match) {
    const updated = { ...match, reports: [...match.reports, report] }
    return {
      incidents: incidents.map((i) => (i.id === match.id ? updated : i)),
      incident: updated,
      merged: true,
    }
  }
  const incident: Incident = {
    id: `inc-${report.id}`,
    intersectionId: report.intersectionId,
    type: report.type,
    reports: [report],
    status: 'open',
    createdAt: report.at,
  }
  return { incidents: [...incidents, incident], incident, merged: false }
}

import { CRITICAL_SCORE, type RankedIncident } from './priority'

export interface AlertFilters {
  level: 'all' | 'critical' | 'warning'
  status: 'all' | 'open' | 'acknowledged'
}

export const NO_FILTERS: AlertFilters = { level: 'all', status: 'all' }

export function filterAlerts(ranked: RankedIncident[], { level, status }: AlertFilters) {
  return ranked.filter(
    (r) =>
      (level === 'all' || (r.score >= CRITICAL_SCORE) === (level === 'critical')) &&
      (status === 'all' || r.incident.status === status),
  )
}

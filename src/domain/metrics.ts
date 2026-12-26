import type { Incident } from '../types'

export function median(values: number[]): number | null {
  if (values.length === 0) return null
  const sorted = [...values].sort((a, b) => a - b)
  const mid = Math.floor(sorted.length / 2)
  return sorted.length % 2 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2
}

interface Summary {
  count: number
  ackMinutes: number | null
  resolveMinutes: number | null
}

function summarize(incidents: Incident[]): Summary {
  const minutes = (key: 'acknowledgedAt' | 'resolvedAt') =>
    median(incidents.flatMap((i) => (i[key] ? [(i[key] - i.createdAt) / 60_000] : [])))
  return {
    count: incidents.length,
    ackMinutes: minutes('acknowledgedAt'),
    resolveMinutes: minutes('resolvedAt'),
  }
}

/** Local midnight, `daysAgo` days back (safe across clock changes). */
function dayStart(now: number, daysAgo: number): number {
  const date = new Date(now)
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() - daysAgo)
  return date.getTime()
}

const between = (incidents: Incident[], from: number, to: number) =>
  incidents.filter((i) => i.createdAt >= from && i.createdAt < to)

/** One entry per day, oldest first, ending today. Alerts count on the day they opened. */
export function dailyMetrics(incidents: Incident[], now: number, days = 14) {
  return Array.from({ length: days }, (_, n) => {
    const ago = days - 1 - n
    const day = dayStart(now, ago)
    return { day, ...summarize(between(incidents, day, dayStart(now, ago - 1))) }
  })
}

/** The last 7 days (today included) against the 7 before them. */
export function weekComparison(incidents: Incident[], now: number) {
  const tomorrow = dayStart(now, -1)
  return {
    current: summarize(between(incidents, dayStart(now, 6), tomorrow)),
    previous: summarize(between(incidents, dayStart(now, 13), dayStart(now, 6))),
  }
}

/** Percent change, or null when there is nothing to compare with. */
export function change(current: number | null, previous: number | null): number | null {
  return current === null || !previous ? null : Math.round(((current - previous) / previous) * 100)
}

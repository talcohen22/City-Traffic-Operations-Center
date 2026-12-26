import { addReport } from '../domain/merge'
import type { AppState, Incident, Intersection, Job, ProblemType, Source, Technician } from '../types'

export const AVENUES = ['Harbor', 'Cedar', 'Liberty', 'Market', 'Museum', 'Park', 'Station', 'Airport']
const STREETS = ['North', 'Mill', 'Central', 'River', 'South']
const ROWS = 'ABCDE'

const CRITICAL = ['C3', 'C4', 'C5', 'A4', 'E8', 'B7']
const MAIN = ['A2', 'A6', 'B4', 'C1', 'C2', 'C6', 'C7', 'C8', 'D4', 'E4']

export const INTERSECTIONS: Intersection[] = STREETS.flatMap((street, row) =>
  AVENUES.map((avenue, col) => {
    const id = `${ROWS[row]}${col + 1}`
    return {
      id,
      name: `${street} St & ${avenue} Ave`,
      importance: CRITICAL.includes(id) ? 3 : MAIN.includes(id) ? 2 : 1,
    }
  }),
)

// [intersection, type, source, minutes ago, note]
const SAMPLE: [string, ProblemType, Source, number, string?][] = [
  ['C4', 'signal_dark', 'sensor', 14, 'Controller stopped responding'],
  ['C4', 'signal_dark', 'driver', 11, 'All lights are off, cars are not stopping'],
  ['C4', 'signal_dark', 'driver', 7],
  ['B7', 'collision', 'driver', 22, 'Two cars blocking the left lane'],
  ['B7', 'collision', 'technician', 18, 'Confirmed, one lane closed'],
  ['E2', 'flooding', 'driver', 41, 'Water covering the right lane'],
  ['E2', 'flooding', 'sensor', 33],
  ['A4', 'stuck_signal', 'sensor', 27, 'Phase has not changed for 4 cycles'],
  ['C7', 'congestion', 'sensor', 16],
  ['C7', 'congestion', 'driver', 9, 'Queue reaches the previous junction'],
  ['D4', 'stuck_signal', 'technician', 52, 'Eastbound stays red'],
  ['A8', 'sensor_fault', 'sensor', 75, 'No data from loop detector'],
  ['D1', 'other', 'driver', 36, 'Fallen branch near the crosswalk'],
]

function openIncidents(now: number): Incident[] {
  const incidents = [...SAMPLE]
    .sort((a, b) => b[3] - a[3])
    .reduce<Incident[]>((list, [intersectionId, type, source, minutes, note], n) => {
      const report = { id: `seed-${n}`, intersectionId, type, source, note, at: now - minutes * 60_000 }
      return addReport(list, report).incidents
    }, [])
  return incidents.map((i) =>
    i.intersectionId === 'D4'
      ? { ...i, status: 'acknowledged' as const, acknowledgedAt: now - 45 * 60_000 }
      : i,
  )
}

const HISTORY_TYPES: ProblemType[] = ['congestion', 'stuck_signal', 'collision', 'sensor_fault', 'flooding', 'signal_dark']

/** Resolved alerts for the past 14 days; response times shorten over the period. */
function history(now: number): Incident[] {
  return Array.from({ length: 14 }, (_, n) => 13 - n).flatMap((daysAgo) => {
    const day = new Date(now)
    day.setHours(0, 0, 0, 0)
    day.setDate(day.getDate() - daysAgo)
    return Array.from({ length: 3 + ((daysAgo * 5) % 4) }, (_, k) => {
      const spread = (daysAgo * 7 + k * 11) % 9
      const ackMin = 4 + Math.round(daysAgo * 0.8) + (spread % 5)
      const resolveMin = ackMin + 18 + daysAgo * 2 + spread
      let createdAt = day.getTime() + (7 + k * 2) * 3_600_000 + spread * 60_000
      // Today's history must already be over.
      if (daysAgo === 0) createdAt = now - (k + 2) * 2 * 3_600_000
      const intersectionId = INTERSECTIONS[(daysAgo * 13 + k * 7) % INTERSECTIONS.length].id
      const type = HISTORY_TYPES[(daysAgo + k) % HISTORY_TYPES.length]
      const id = `history-${daysAgo}-${k}`
      return {
        id,
        intersectionId,
        type,
        status: 'resolved' as const,
        createdAt,
        acknowledgedAt: createdAt + ackMin * 60_000,
        resolvedAt: createdAt + resolveMin * 60_000,
        reports: [{ id, intersectionId, type, source: 'sensor' as const, at: createdAt }],
      }
    })
  })
}

/** Shifts are placed around the first load, so some technicians are on duty. */
function technicians(now: number): Technician[] {
  const hour = new Date(now).getHours()
  const at = (offset: number) => (hour + offset + 24) % 24
  // Two halves of the day, so someone is always on shift for every skill.
  const onDuty = { shiftStart: at(-3), shiftEnd: at(9) }
  const offDuty = { shiftStart: at(9), shiftEnd: at(-3) }
  return [
    { id: 't1', name: 'Dana Levi', skills: ['electrical', 'signals'], locationId: 'C2', ...onDuty },
    { id: 't2', name: 'Omar Haddad', skills: ['signals', 'sensors'], locationId: 'D3', ...onDuty },
    { id: 't3', name: 'Maya Friedman', skills: ['drainage', 'road'], locationId: 'E5', ...onDuty },
    { id: 't4', name: 'Yossi Peretz', skills: ['road', 'electrical'], locationId: 'A6', ...onDuty },
    { id: 't5', name: 'Lena Novak', skills: ['drainage', 'sensors'], locationId: 'B1', ...offDuty },
    { id: 't6', name: 'Sam Carter', skills: ['signals', 'electrical', 'road'], locationId: 'E8', ...offDuty },
  ]
}

export function createSeed(now: number): AppState {
  const open = openIncidents(now)
  const jobs: Job[] = [
    {
      id: 'seed-job',
      incidentId: open.find((i) => i.intersectionId === 'D4')!.id,
      technicianId: 't2',
      status: 'en_route',
      assignedAt: now - 45 * 60_000,
      updatedAt: now - 8 * 60_000,
    },
  ]
  return { incidents: [...history(now), ...open], jobs, technicians: technicians(now) }
}

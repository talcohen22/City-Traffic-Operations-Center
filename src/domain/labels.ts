import type { Intersection, JobStatus, ProblemType, Source } from '../types'

export const TYPE_LABEL: Record<ProblemType, string> = {
  signal_dark: 'Signal dark',
  collision: 'Collision',
  flooding: 'Flooding',
  stuck_signal: 'Stuck signal',
  congestion: 'Heavy congestion',
  sensor_fault: 'Sensor fault',
  other: 'Other problem',
}

export const SOURCE_LABEL: Record<Source, string> = {
  sensor: 'Sensor',
  driver: 'Driver',
  technician: 'Field technician',
}

export const IMPORTANCE_LABEL: Record<Intersection['importance'], string> = {
  1: 'Local',
  2: 'Main road',
  3: 'Critical junction',
}

export function ago(at: number, now: number): string {
  const min = Math.max(0, Math.floor((now - at) / 60_000))
  if (min < 1) return 'just now'
  if (min < 60) return `${min} min ago`
  const hours = Math.floor(min / 60)
  return hours < 24 ? `${hours} h ago` : `${Math.floor(hours / 24)} d ago`
}

export const JOB_LABEL: Record<JobStatus, string> = {
  assigned: 'Assigned',
  en_route: 'En route',
  on_site: 'On site',
  fixed: 'Fixed',
  cancelled: 'Cancelled',
}

export const DRIVER_ADVICE: Record<ProblemType, string> = {
  signal_dark: 'Traffic lights are off. Treat the junction as an all-way stop.',
  collision: 'Crash reported. Expect lane closures, or take another way.',
  flooding: 'Water on the road. Do not drive through deep water.',
  stuck_signal: 'Traffic light is stuck. Expect delays and cross with care.',
  congestion: 'Heavy traffic. Allow extra time.',
  sensor_fault: 'Equipment fault. No effect on driving.',
  other: 'A problem was reported here. Drive with care.',
}

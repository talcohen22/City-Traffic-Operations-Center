export const PROBLEM_TYPES = [
  'signal_dark',
  'collision',
  'flooding',
  'stuck_signal',
  'congestion',
  'sensor_fault',
  'other',
] as const
export type ProblemType = (typeof PROBLEM_TYPES)[number]

export const SOURCES = ['sensor', 'driver', 'technician'] as const
export type Source = (typeof SOURCES)[number]

export type Status = 'open' | 'acknowledged' | 'resolved'

export interface Intersection {
  id: string
  name: string
  importance: 1 | 2 | 3
}

export interface Report {
  id: string
  intersectionId: string
  type: ProblemType
  source: Source
  note?: string
  at: number
}

export interface Incident {
  id: string
  intersectionId: string
  type: ProblemType
  reports: Report[]
  status: Status
  createdAt: number
  acknowledgedAt?: number
  resolvedAt?: number
}

export const SKILLS = ['electrical', 'signals', 'drainage', 'sensors', 'road'] as const
export type Skill = (typeof SKILLS)[number]

export interface Technician {
  id: string
  name: string
  skills: Skill[]
  locationId: string
  shiftStart: number // hour of day, 0-23
  shiftEnd: number
}

export const JOB_STATUSES = ['assigned', 'en_route', 'on_site', 'fixed', 'cancelled'] as const
export type JobStatus = (typeof JOB_STATUSES)[number]

export interface Job {
  id: string
  incidentId: string
  technicianId: string
  status: JobStatus
  assignedAt: number
  updatedAt: number
  note?: string
}

export interface AppState {
  incidents: Incident[]
  jobs: Job[]
  technicians: Technician[]
}

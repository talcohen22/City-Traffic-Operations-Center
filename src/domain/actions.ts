import type { ProblemType } from '../types'

export const RECOMMENDED_ACTION: Record<ProblemType, string> = {
  signal_dark: 'Request police traffic control and send an electrical technician to restore power.',
  collision: 'Notify emergency services, then adjust nearby signals to divert traffic.',
  flooding: 'Alert the drainage crew and warn drivers away from the flooded lanes.',
  stuck_signal: 'Switch the controller to flashing mode and send a signal technician.',
  congestion: 'Extend green time on the busiest approach and keep monitoring.',
  sensor_fault: 'Verify conditions by another source and schedule a sensor check.',
  other: 'Read the report notes and contact the reporter to confirm the problem.',
}

import type { AppointmentStatus } from '../types/appointment.types'

/**
 * Solid status colours for the calendar: event fills in the time grid and
 * the marker in the month view.
 *
 * These carry white text in week/day views, so each one clears 4.5:1 —
 * deliberately darker than the badge tints in `status.ts` for that reason.
 * Cancelled takes the clay signal colour; no-show is inert grey.
 */
export const appointmentStatusColors: Record<AppointmentStatus, string> = {
  OPEN: '#2563EB',
  CHECKED_IN: '#B45309',
  IN_PROGRESS: '#C2410C',
  COMPLETED: '#15803D',
  CANCELLED: '#A44C38',
  NO_SHOW: '#615D55',
}

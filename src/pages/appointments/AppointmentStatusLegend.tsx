import { appointmentStatusColors } from '../../utils/appointmentColors'
import { appointmentStatusLabels } from '../../utils/status'
import type { AppointmentStatus } from '../../types/appointment.types'

/** Colour key for the calendar statuses (each chip also carries its label). */
export function AppointmentStatusLegend() {
  return (
    <ul className="flex flex-wrap gap-2">
      {(
        Object.entries(appointmentStatusColors) as Array<
          [AppointmentStatus, string]
        >
      ).map(([status, color]) => (
        <li
          key={status}
          className="inline-flex items-center gap-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600"
        >
          <span
            className="inline-block h-2.5 w-2.5 rounded-full"
            style={{ backgroundColor: color }}
            aria-hidden="true"
          />
          {appointmentStatusLabels[status]}
        </li>
      ))}
    </ul>
  )
}

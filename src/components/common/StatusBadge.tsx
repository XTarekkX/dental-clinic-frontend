import type { AppointmentStatus } from '../../types/appointment.types'
import {
  appointmentStatusClasses,
  appointmentStatusLabels,
} from '../../utils/status'

interface StatusBadgeProps {
  status: AppointmentStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium',
        appointmentStatusClasses[status],
      ].join(' ')}
    >
      {appointmentStatusLabels[status]}
    </span>
  )
}

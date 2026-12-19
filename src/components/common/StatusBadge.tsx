import type { AppointmentStatus } from '../../types/appointment.types'

interface StatusBadgeProps {
  status: AppointmentStatus
}

const statusClassMap: Record<AppointmentStatus, string> = {
  OPEN: 'bg-blue-50 text-blue-700',
  CHECKED_IN: 'bg-amber-50 text-amber-700',
  IN_PROGRESS: 'bg-orange-50 text-orange-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
  NO_SHOW: 'bg-slate-100 text-slate-700',
}

export function StatusBadge({ status }: StatusBadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        statusClassMap[status],
      ].join(' ')}
    >
      {status.replace('_', ' ')}
    </span>
  )
}
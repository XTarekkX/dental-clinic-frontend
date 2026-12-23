import type { Appointment } from '../../types/appointment.types'
import { EmptyState } from '../../components/common/EmptyState'
import { StatusBadge } from '../../components/common/StatusBadge'
import { formatDate, formatTime } from '../../utils/formatters'

interface PatientAppointmentsTabProps {
  appointments: Appointment[]
  onSelectAppointment?: (appointmentId: number) => void
  /** Shown as the empty-state call to action (guideline §5). */
  onCreateAppointment?: () => void
}

export function PatientAppointmentsTab({
  appointments,
  onSelectAppointment,
  onCreateAppointment,
}: PatientAppointmentsTabProps) {
  if (appointments.length === 0) {
    return (
      <EmptyState
        title="No appointments found"
        description="This patient does not have any appointments yet."
        actionLabel={onCreateAppointment ? 'New appointment' : undefined}
        onAction={onCreateAppointment}
      />
    )
  }

  return (
    <div className="space-y-3">
      <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {appointments.map((appointment) => (
          <button
            key={appointment.id}
            type="button"
            onClick={() => onSelectAppointment?.(appointment.id)}
            className="block w-full px-4 py-4 text-left transition-colors duration-fast ease-fluid hover:bg-slate-50 active:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h3 className="text-sm font-medium text-slate-900">
                  {appointment.reason}
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  {appointment.doctorFullName}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-sm text-slate-600">
                  <span>
                    {formatDate(appointment.scheduledAt)} at{' '}
                    {formatTime(appointment.scheduledAt)}
                  </span>
                  <span>{appointment.durationMinutes} mins</span>
                </div>
              </div>

              <StatusBadge status={appointment.status} />
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}
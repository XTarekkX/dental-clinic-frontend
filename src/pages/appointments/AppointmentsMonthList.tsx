import type { Appointment } from '../../types/appointment.types'
import { EmptyState } from '../../components/common/EmptyState'
import { SkeletonRows } from '../../components/common/Skeleton'
import { appointmentStatusClasses, appointmentStatusLabels } from '../../utils/status'
import { formatDate, formatTime } from '../../utils/formatters'

interface AppointmentsMonthListProps {
  appointments: Appointment[]
  isLoading: boolean
  onOpenAppointment: (appointmentId: number) => void
  onCreateAppointment: () => void
}

/** Accessible list of every appointment in the visible calendar range. */
export function AppointmentsMonthList({
  appointments,
  isLoading,
  onOpenAppointment,
  onCreateAppointment,
}: AppointmentsMonthListProps) {
  if (isLoading) {
    return (
      <div role="status" aria-label="Loading appointments">
        <SkeletonRows rows={5} />
      </div>
    )
  }

  if (appointments.length === 0) {
    return (
      <div className="p-5">
        <EmptyState
          title="No appointments found"
          description="There are no appointments in the currently visible calendar range."
          actionLabel="New appointment"
          onAction={onCreateAppointment}
        />
      </div>
    )
  }

  return (
    <div className="divide-y divide-slate-100">
      {appointments.map((appointment) => (
        <button
          key={appointment.id}
          type="button"
          onClick={() => onOpenAppointment(appointment.id)}
          className="flex w-full flex-col gap-3 px-5 py-4 text-left transition-colors duration-fast ease-fluid hover:bg-slate-50 active:bg-slate-100 lg:flex-row lg:items-center lg:justify-between"
        >
          <div className="min-w-0 flex-1">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
              <h3 className="truncate text-sm font-medium text-slate-900">
                {appointment.patientFullName}
              </h3>

              <span
                className={[
                  'inline-flex w-fit items-center rounded-md px-2 py-1 text-xs font-medium',
                  appointmentStatusClasses[appointment.status],
                ].join(' ')}
              >
                {appointmentStatusLabels[appointment.status]}
              </span>
            </div>

            <p className="mt-1 text-sm text-slate-500">{appointment.reason}</p>

            <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500">
              <span>
                {formatDate(appointment.scheduledAt)} at{' '}
                {formatTime(appointment.scheduledAt)}
              </span>
              <span>{appointment.doctorFullName}</span>
              <span>{appointment.durationMinutes} mins</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  )
}

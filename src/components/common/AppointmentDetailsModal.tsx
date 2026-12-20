import { useMemo, useState } from 'react'
import { Pencil } from 'lucide-react'
import { Modal } from './Modal'
import { LoadingSpinner } from './LoadingSpinner'
import { StatusBadge } from './StatusBadge'
import { Tabs } from './Tabs'
import { AppointmentNotesSection } from './AppointmentNotesSection'
import { AppointmentOperationsSection } from './AppointmentOperationsSection.tsx'
import { formatDate, formatTime } from '../../utils/formatters'
import {
  formatAppointmentStatusLabel,
  getNextAppointmentStatuses,
} from '../../utils/appointmentStatus'
import {
  canCreateAppointmentNote,
  shouldShowAppointmentNotesTab,
} from '../../utils/appointmentNoteRules'
import {
  canCreateAppointmentOperation,
  shouldShowAppointmentOperationsTab,
} from '../../utils/appointmentOperationRules.ts'
import { useAppointmentNotes } from '../../hooks/useAppointmentNotes'
import { useAppointmentOperations } from '../../hooks/useAppointmentOperations.ts'
import { useAuthStore } from '../../store/authStore'
import { canManageDoctorOwnedRecord } from '../../utils/ownership'
import type { Appointment } from '../../types/appointment.types'

interface AppointmentDetailsModalProps {
  isOpen: boolean
  appointment: Appointment | null | undefined
  isLoading?: boolean
  isSubmitting?: boolean
  onClose: () => void
  onEdit?: () => void
  onAddNote?: () => void
  onAddOperation?: () => void
  onChangeStatus: (status: Appointment['status']) => void
}

type AppointmentModalTab = 'details' | 'notes' | 'operations'

const Field = ({
  label,
  value,
}: {
  label: string
  value: string | number | null | undefined
}) => (
  <div>
    <p className="text-xs text-slate-500">{label}</p>
    <p className="mt-1 text-sm text-slate-900">{value || '—'}</p>
  </div>
)

export function AppointmentDetailsModal({
  isOpen,
  appointment,
  isLoading = false,
  isSubmitting = false,
  onClose,
  onEdit,
  onAddNote,
  onAddOperation,
  onChangeStatus,
}: AppointmentDetailsModalProps) {
  const [activeTab, setActiveTab] = useState<AppointmentModalTab>('details')
  const user = useAuthStore((state) => state.user)
  const canManageAppointment = canManageDoctorOwnedRecord(user, appointment)

  const appointmentNotesQuery = useAppointmentNotes(
    appointment?.patientId ?? null,
    appointment?.id ?? null,
    Boolean(appointment),
  )

  const appointmentOperationsQuery = useAppointmentOperations(
    appointment?.patientId ?? null,
    appointment?.id ?? null,
    Boolean(appointment),
  )

  const appointmentNotes = appointmentNotesQuery.notes
  const appointmentOperations = appointmentOperationsQuery.operations

  const availableTabs = useMemo(() => {
    if (!appointment) return ['details'] as AppointmentModalTab[]

    const tabs: AppointmentModalTab[] = ['details']

    if (shouldShowAppointmentNotesTab(appointment.status, appointmentNotes)) {
      tabs.push('notes')
    }

    if (
      shouldShowAppointmentOperationsTab(
        appointment.status,
        appointmentOperations,
      )
    ) {
      tabs.push('operations')
    }

    return tabs
  }, [appointment, appointmentNotes, appointmentOperations])

  const nextStatuses = appointment
    ? getNextAppointmentStatuses(appointment.status)
    : []

  const canAddNote = appointment
    ? canManageAppointment && canCreateAppointmentNote(appointment.status)
    : false

  const canAddOperation = appointment
    ? canManageAppointment && canCreateAppointmentOperation(appointment.status)
    : false

  return (
    <Modal isOpen={isOpen} title="Appointment details" onClose={onClose}>
      {isLoading ? (
        <LoadingSpinner />
      ) : !appointment ? (
        <div className="p-6 text-sm text-slate-600">
          Appointment details could not be loaded.
        </div>
      ) : (
        <div className="space-y-6 p-5 sm:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
            <div>
              <h3 className="text-lg font-medium text-slate-900">
                {appointment.patientFullName}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Appointment #{appointment.id}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <StatusBadge status={appointment.status} />
              {canManageAppointment && onEdit && (
                <button
                  type="button"
                  onClick={onEdit}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
                >
                  <Pencil className="h-4 w-4" />
                  Edit
                </button>
              )}
            </div>
          </div>

          <Tabs
            tabs={availableTabs}
            activeTab={activeTab}
            onChange={(tab) => setActiveTab(tab)}
            ariaLabel="Appointment sections"
            labels={{
              details: 'Details',
              notes: 'Notes',
              operations: 'Operations',
            }}
          />

          <div
            role="tabpanel"
            aria-label={
              availableTabs.includes(activeTab)
                ? { details: 'Details', notes: 'Notes', operations: 'Operations' }[activeTab]
                : undefined
            }
          >

          {activeTab === 'details' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2">
                <Field
                  label="Patient"
                  value={appointment.patientFullName}
                />
                <Field
                  label="Doctor"
                  value={appointment.doctorFullName}
                />
                <Field
                  label="Date"
                  value={formatDate(appointment.scheduledAt)}
                />
                <Field
                  label="Time"
                  value={formatTime(appointment.scheduledAt)}
                />
                <Field
                  label="Duration"
                  value={`${appointment.durationMinutes} minutes`}
                />
                <Field
                  label="Reason"
                  value={appointment.reason}
                />
              </div>

              {canManageAppointment && nextStatuses.length > 0 && (
                <div>
                  <h4 className="mb-3 text-sm font-medium text-slate-500">
                    Next actions
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {nextStatuses.map((status) => (
                      <button
                        key={status}
                        type="button"
                        disabled={isSubmitting}
                        onClick={() => onChangeStatus(status)}
                        className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
                      >
                        {formatAppointmentStatusLabel(status)}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {canManageAppointment && nextStatuses.length === 0 && (
                <div className="rounded-lg bg-slate-50 p-4 text-sm text-slate-600">
                  This appointment is in a terminal state. No further status changes are available.
                </div>
              )}
            </div>
          )}

          {activeTab === 'notes' && (
            <>
              {appointmentNotesQuery.isLoading ? (
                <LoadingSpinner />
              ) : (
                <AppointmentNotesSection
                  notes={appointmentNotes}
                  canAddNote={canAddNote}
                  onAddNote={() => onAddNote?.()}
                />
              )}
            </>
          )}

          {activeTab === 'operations' && (
            <>
              {appointmentOperationsQuery.isLoading ? (
                <LoadingSpinner />
              ) : (
                <AppointmentOperationsSection
                  operations={appointmentOperations}
                  canAddOperation={canAddOperation}
                  onAddOperation={() => onAddOperation?.()}
                />
              )}
            </>
          )}
          </div>
        </div>
      )}
    </Modal>
  )
}

import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { usePatientDetail } from '../../hooks/usePatientDetail'
import { usePatientOperations } from '../../hooks/usePatientOperations'
import { useCreateOperation } from '../../hooks/useCreateOperation'
import { useCreateNote } from '../../hooks/useCreateNote'
import { useCreateAppointment } from '../../hooks/useCreateAppointment'
import { useUpdateNote } from '../../hooks/useUpdateNote'
import { useDeleteNote } from '../../hooks/useDeleteNote'
import { useAppointmentDetail } from '../../hooks/useAppointmentDetail'
import { useUpdateAppointmentStatus } from '../../hooks/useUpdateAppointmentStatus'
import { useUpdateAppointment } from '../../hooks/useUpdateAppointment'
import { useOperationDetail } from '../../hooks/useOperationDetail'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { Skeleton, SkeletonRows } from '../../components/common/Skeleton'
import { ErrorState } from '../../components/common/ErrorState'
import { Tabs } from '../../components/common/Tabs'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { AppointmentDetailsModal } from '../../components/common/AppointmentDetailsModal'
import { OperationDetailsModal } from '../../components/common/OperationDetailsModal'
import { NoteForm } from '../../components/forms/NoteForm'
import { EditNoteForm } from '../../components/forms/EditNoteForm'
import { AppointmentForm } from '../../components/forms/AppointmentForm'
import { EditAppointmentForm } from '../../components/forms/EditAppointmentForm'
import { OperationForm } from '../../components/forms/OperationForm'
import { PatientProfileTab } from './PatientProfileTab'
import { PatientAppointmentsTab } from './PatientAppointmentsTab'
import { PatientNotesTab } from './PatientNotesTab'
import { PatientOperationsTab } from './PatientOperationsTab'
import { APP_ROUTES } from '../../utils/constants'
import { formatFullName } from '../../utils/formatters'
import type { Note } from '../../types/note.types'

type PatientDetailTab = 'profile' | 'appointments' | 'notes' | 'operations'

const tabs: PatientDetailTab[] = [
  'profile',
  'appointments',
  'notes',
  'operations',
]

export function PatientDetailPage() {
  const { id } = useParams()
  const patientId = Number(id)

  const [activeTab, setActiveTab] = useState<PatientDetailTab>('profile')
  const [isCreateNoteOpen, setIsCreateNoteOpen] = useState(false)
  const [isCreateAppointmentOpen, setIsCreateAppointmentOpen] = useState(false)
  const [isCreateAppointmentNoteOpen, setIsCreateAppointmentNoteOpen] =
    useState(false)
  const [isCreateOperationOpen, setIsCreateOperationOpen] = useState(false)
  const [isEditAppointmentOpen, setIsEditAppointmentOpen] = useState(false)
  const [editingNote, setEditingNote] = useState<Note | null>(null)
  const [deletingNote, setDeletingNote] = useState<Note | null>(null)

  const [selectedAppointmentId, setSelectedAppointmentId] = useState<
    number | null
  >(null)

  const [selectedOperationId, setSelectedOperationId] = useState<number | null>(
    null,
  )

  const { patientQuery, appointmentsQuery, notesQuery } =
    usePatientDetail(patientId)

  const operationsQuery = usePatientOperations(patientId)

  const appointmentDetailQuery = useAppointmentDetail(
    selectedAppointmentId,
    selectedAppointmentId !== null,
  )

  const operationDetailQuery = useOperationDetail(selectedOperationId)

  const createOperationMutation = useCreateOperation({
    patientId,
    onSuccess: () => {
      setIsCreateOperationOpen(false)
      setActiveTab('operations')
    },
  })

  const createNoteMutation = useCreateNote({
    patientId,
    onSuccess: () => {
      setIsCreateNoteOpen(false)
      setIsCreateAppointmentNoteOpen(false)
      setActiveTab('notes')
    },
  })

  const createAppointmentMutation = useCreateAppointment({
    patientId,
    onSuccess: () => {
      setIsCreateAppointmentOpen(false)
      setActiveTab('appointments')
    },
  })

  const updateAppointmentStatusMutation = useUpdateAppointmentStatus({
    patientId,
    appointmentId: selectedAppointmentId,
  })

  const updateAppointmentMutation = useUpdateAppointment({
    patientId,
    appointmentId: selectedAppointmentId,
    onSuccess: () => {
      setIsEditAppointmentOpen(false)
    },
  })

  const updateNoteMutation = useUpdateNote({
    patientId,
    onSuccess: () => {
      setEditingNote(null)
      setActiveTab('notes')
    },
  })

  const deleteNoteMutation = useDeleteNote({ patientId })

  // Only the profile is required to render the page. Other sections fail
  // independently so one broken widget never blanks the whole record.
  const isLoading = patientQuery.isLoading

  const patient = patientQuery.data

  const appointments = useMemo(
    () => appointmentsQuery.data ?? [],
    [appointmentsQuery.data],
  )

  const notes = useMemo(() => notesQuery.data ?? [], [notesQuery.data])

  const operations = useMemo(
    () => operationsQuery.data ?? [],
    [operationsQuery.data],
  )

  if (!Number.isFinite(patientId)) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-6">
        <h2 className="text-lg font-medium text-slate-900">
          Invalid patient
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          The patient ID in the route is not valid.
        </p>
      </div>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading patient">
        <Skeleton className="h-8 w-72" />
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <SkeletonRows rows={4} />
        </div>
      </div>
    )
  }

  if (patientQuery.isError || !patient) {
    return (
      <div className="p-5">
        <ErrorState
          error={patientQuery.error}
          title="We couldn't load this patient"
          onRetry={() => void patientQuery.refetch()}
        />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4">
          <Link
            to={APP_ROUTES.patients}
            className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to patients
          </Link>

          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
                  {formatFullName(patient.firstName, patient.lastName)}
                </h1>
                <p className="mt-1 text-sm text-slate-500">
                  Patient ID #{patient.id}
                </p>
              </div>

              <div className="flex flex-wrap gap-4 text-sm text-slate-600">
                <span>
                  <span className="font-medium text-slate-900">{appointments.length}</span> appointments
                </span>
                <span>
                  <span className="font-medium text-slate-900">{notes.length}</span> notes
                </span>
                <span>
                  <span className="font-medium text-slate-900">{operations.length}</span> operations
                </span>
              </div>
            </div>
          </section>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <Tabs
              tabs={tabs}
              activeTab={activeTab}
              onChange={setActiveTab}
              labels={{
                profile: 'Profile',
                appointments: 'Appointments',
                notes: 'Notes',
                operations: 'Operations',
              }}
            />

            <div className="flex justify-start sm:justify-end">
              {activeTab === 'appointments' && (
                <button
                  type="button"
                  onClick={() => setIsCreateAppointmentOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  <Plus className="h-4 w-4" />
                  New appointment
                </button>
              )}

              {activeTab === 'notes' && (
                <button
                  type="button"
                  onClick={() => setIsCreateNoteOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  <Plus className="h-4 w-4" />
                  New note
                </button>
              )}

              {activeTab === 'operations' && (
                <button
                  type="button"
                  onClick={() => setIsCreateOperationOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
                >
                  <Plus className="h-4 w-4" />
                  New operation
                </button>
              )}
            </div>
          </div>
        </div>

        {activeTab === 'profile' && <PatientProfileTab patient={patient} />}

        {activeTab === 'appointments' &&
          (appointmentsQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={appointmentsQuery.error}
                title="We couldn't load appointments"
                note="The patient profile and other sections are still available."
                onRetry={() => void appointmentsQuery.refetch()}
              />
            </div>
          ) : appointmentsQuery.isLoading ? (
            <LoadingSpinner />
          ) : (
            <PatientAppointmentsTab
              appointments={appointments}
              onSelectAppointment={(appointmentId) =>
                setSelectedAppointmentId(appointmentId)
              }
            />
          ))}

        {activeTab === 'notes' &&
          (notesQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={notesQuery.error}
                title="We couldn't load clinical notes"
                note="The patient profile and appointments are still available."
                onRetry={() => void notesQuery.refetch()}
              />
            </div>
          ) : notesQuery.isLoading ? (
            <LoadingSpinner />
          ) : (
            <PatientNotesTab
              notes={notes}
              onEdit={(note) => setEditingNote(note)}
              onDelete={(note) => setDeletingNote(note)}
            />
          ))}

        {activeTab === 'operations' &&
          (operationsQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={operationsQuery.error}
                title="We couldn't load operations"
                note="The patient profile and other sections are still available."
                onRetry={() => void operationsQuery.refetch()}
              />
            </div>
          ) : operationsQuery.isLoading ? (
            <LoadingSpinner />
          ) : (
            <PatientOperationsTab
              operations={operations}
              onSelectOperation={(operationId) =>
                setSelectedOperationId(operationId)
              }
            />
          ))}
      </div>

      <Modal
        isOpen={isCreateAppointmentOpen}
        title="Create appointment"
        onClose={() => {
          if (!createAppointmentMutation.isPending) {
            setIsCreateAppointmentOpen(false)
          }
        }}
      >
        <AppointmentForm
          isSubmitting={createAppointmentMutation.isPending}
          onSubmit={(values) => {
            createAppointmentMutation.mutate({
              patientId,
              scheduledAt: values.scheduledAt,
              durationMinutes: values.durationMinutes,
              reason: values.reason,
            })
          }}
        />
      </Modal>

      <Modal
        isOpen={isCreateNoteOpen}
        title="Add clinical note"
        onClose={() => {
          if (!createNoteMutation.isPending) {
            setIsCreateNoteOpen(false)
          }
        }}
      >
        <NoteForm
          appointments={appointments}
          isSubmitting={createNoteMutation.isPending}
          onSubmit={(values) => {
            createNoteMutation.mutate({
              patientId,
              appointmentId: values.appointmentId,
              content: values.content,
            })
          }}
        />
      </Modal>

      <Modal
        isOpen={isCreateOperationOpen}
        title="Add operation"
        onClose={() => {
          if (!createOperationMutation.isPending) {
            setIsCreateOperationOpen(false)
          }
        }}
      >
        <OperationForm
          patientId={patientId}
          appointments={appointments}
          isSubmitting={createOperationMutation.isPending}
          onSubmit={(values) => {
            createOperationMutation.mutate(values)
          }}
        />
      </Modal>

      <Modal
        isOpen={Boolean(editingNote)}
        title="Edit clinical note"
        onClose={() => {
          if (!updateNoteMutation.isPending) {
            setEditingNote(null)
          }
        }}
      >
        {editingNote && (
          <EditNoteForm
            initialContent={editingNote.content}
            isSubmitting={updateNoteMutation.isPending}
            onSubmit={(content) => {
              updateNoteMutation.mutate({
                noteId: editingNote.id,
                content,
              })
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(deletingNote)}
        title="Delete clinical note"
        description="This note will be permanently removed. If it was created by another doctor, the clinic will block this action and the note will stay in the record."
        confirmLabel="Delete Note"
        isConfirming={deleteNoteMutation.isPending}
        onClose={() => {
          if (!deleteNoteMutation.isPending) {
            setDeletingNote(null)
          }
        }}
        onConfirm={() => {
          if (!deletingNote) return

          deleteNoteMutation.mutate(deletingNote.id, {
            onSuccess: () => {
              setDeletingNote(null)
            },
          })
        }}
      />

      <AppointmentDetailsModal
        isOpen={selectedAppointmentId !== null}
        appointment={appointmentDetailQuery.data}
        isLoading={appointmentDetailQuery.isLoading}
        isSubmitting={updateAppointmentStatusMutation.isPending}
        onClose={() => {
          setSelectedAppointmentId(null)
          setIsEditAppointmentOpen(false)
          setIsCreateAppointmentNoteOpen(false)
        }}
        onEdit={() => setIsEditAppointmentOpen(true)}
        onAddNote={() => setIsCreateAppointmentNoteOpen(true)}
        onChangeStatus={(status) => {
          if (selectedAppointmentId === null) return

          updateAppointmentStatusMutation.mutate({
            appointmentId: selectedAppointmentId,
            status,
          })
        }}
      />

      <OperationDetailsModal
        isOpen={selectedOperationId !== null}
        operation={operationDetailQuery.data}
        isLoading={operationDetailQuery.isLoading}
        appointments={appointments}
        onClose={() => setSelectedOperationId(null)}
      />

      <Modal
        isOpen={isEditAppointmentOpen && Boolean(appointmentDetailQuery.data)}
        title="Edit appointment"
        onClose={() => {
          if (!updateAppointmentMutation.isPending) {
            setIsEditAppointmentOpen(false)
          }
        }}
      >
        {appointmentDetailQuery.data && (
          <EditAppointmentForm
            appointment={appointmentDetailQuery.data}
            isSubmitting={updateAppointmentMutation.isPending}
            onSubmit={(values) => {
              if (selectedAppointmentId === null) return

              updateAppointmentMutation.mutate({
                appointmentId: selectedAppointmentId,
                payload: {
                  patientId: appointmentDetailQuery.data.patientId,
                  scheduledAt: values.scheduledAt,
                  durationMinutes: values.durationMinutes,
                  reason: values.reason,
                },
              })
            }}
          />
        )}
      </Modal>

      <Modal
        isOpen={
          isCreateAppointmentNoteOpen &&
          selectedAppointmentId !== null &&
          Boolean(appointmentDetailQuery.data)
        }
        title="Add appointment note"
        onClose={() => {
          if (!createNoteMutation.isPending) {
            setIsCreateAppointmentNoteOpen(false)
          }
        }}
      >
        <NoteForm
          appointments={appointments}
          isSubmitting={createNoteMutation.isPending}
          onSubmit={(values) => {
            if (!appointmentDetailQuery.data) return

            createNoteMutation.mutate({
              patientId: appointmentDetailQuery.data.patientId,
              appointmentId: appointmentDetailQuery.data.id,
              content: values.content,
            })
          }}
        />
      </Modal>
    </>
  )
}
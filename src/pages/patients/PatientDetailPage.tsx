import { useMemo, useState } from 'react'
import { useParams } from 'react-router-dom'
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
import { PatientProfileTab } from './PatientProfileTab'
import { PatientAppointmentsTab } from './PatientAppointmentsTab'
import { PatientNotesTab } from './PatientNotesTab'
import { PatientOperationsTab } from './PatientOperationsTab'
import { PatientDetailHeader } from './PatientDetailHeader'
import { PatientAllergyStrip } from './PatientAllergyStrip'
import { patientTabLabels, type PatientDetailTab } from './patientTabs'
import { entityTitleClassName } from '../../utils/typeStyles'
import { PatientDetailModals } from './PatientDetailModals'
import type { Note } from '../../types/note.types'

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
        <h2 className={entityTitleClassName}>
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
        <PatientDetailHeader
          patient={patient}
          counts={{
            appointments: appointments.length,
            notes: notes.length,
            operations: operations.length,
          }}
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          onNewAppointment={() => setIsCreateAppointmentOpen(true)}
          onNewNote={() => setIsCreateNoteOpen(true)}
          onNewOperation={() => setIsCreateOperationOpen(true)}
        />

        <PatientAllergyStrip allergies={patient.allergies} />

        <div
          role="tabpanel"
          aria-label={patientTabLabels[activeTab]}
          tabIndex={0}
          className="space-y-4"
        >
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
                onSelectAppointment={setSelectedAppointmentId}
                onCreateAppointment={() => setIsCreateAppointmentOpen(true)}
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
                onEdit={setEditingNote}
                onDelete={setDeletingNote}
                onCreateNote={() => setIsCreateNoteOpen(true)}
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
                onSelectOperation={setSelectedOperationId}
                onCreateOperation={() => setIsCreateOperationOpen(true)}
              />
            ))}
        </div>
      </div>

      <PatientDetailModals
        patientId={patientId}
        appointments={appointments}
        appointmentDetail={appointmentDetailQuery.data}
        isAppointmentDetailLoading={appointmentDetailQuery.isLoading}
        operationDetail={operationDetailQuery.data}
        isOperationDetailLoading={operationDetailQuery.isLoading}
        open={{
          createAppointment: isCreateAppointmentOpen,
          createNote: isCreateNoteOpen,
          createOperation: isCreateOperationOpen,
          createAppointmentNote: isCreateAppointmentNoteOpen,
          editAppointment: isEditAppointmentOpen,
          editingNote,
          deletingNote,
          selectedAppointmentId,
          selectedOperationId,
        }}
        onOpen={{
          editAppointment: () => setIsEditAppointmentOpen(true),
          createAppointmentNote: () => setIsCreateAppointmentNoteOpen(true),
        }}
        onClose={{
          createAppointment: () => {
            if (!createAppointmentMutation.isPending) {
              setIsCreateAppointmentOpen(false)
            }
          },
          createNote: () => {
            if (!createNoteMutation.isPending) setIsCreateNoteOpen(false)
          },
          createOperation: () => {
            if (!createOperationMutation.isPending) {
              setIsCreateOperationOpen(false)
            }
          },
          createAppointmentNote: () => {
            if (!createNoteMutation.isPending) {
              setIsCreateAppointmentNoteOpen(false)
            }
          },
          editAppointment: () => {
            if (!updateAppointmentMutation.isPending) {
              setIsEditAppointmentOpen(false)
            }
          },
          appointmentDetails: () => {
            setSelectedAppointmentId(null)
            setIsEditAppointmentOpen(false)
            setIsCreateAppointmentNoteOpen(false)
          },
          operationDetails: () => setSelectedOperationId(null),
          editingNote: () => {
            if (!updateNoteMutation.isPending) setEditingNote(null)
          },
          deletingNote: () => {
            if (!deleteNoteMutation.isPending) setDeletingNote(null)
          },
        }}
        onNoteDeleted={() => setDeletingNote(null)}
        mutations={{
          createAppointment: createAppointmentMutation,
          createNote: createNoteMutation,
          createOperation: createOperationMutation,
          updateNote: updateNoteMutation,
          deleteNote: deleteNoteMutation,
          updateAppointment: updateAppointmentMutation,
          updateAppointmentStatus: updateAppointmentStatusMutation,
        }}
      />
    </>
  )
}

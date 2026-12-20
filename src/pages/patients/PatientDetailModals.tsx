import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { AppointmentDetailsModal } from '../../components/common/AppointmentDetailsModal'
import { OperationDetailsModal } from '../../components/common/OperationDetailsModal'
import { NoteForm } from '../../components/forms/NoteForm'
import { EditNoteForm } from '../../components/forms/EditNoteForm'
import { AppointmentForm } from '../../components/forms/AppointmentForm'
import { EditAppointmentForm } from '../../components/forms/EditAppointmentForm'
import { OperationForm } from '../../components/forms/OperationForm'
import { useCreateAppointment } from '../../hooks/useCreateAppointment'
import { useCreateNote } from '../../hooks/useCreateNote'
import { useCreateOperation } from '../../hooks/useCreateOperation'
import { useUpdateNote } from '../../hooks/useUpdateNote'
import { useDeleteNote } from '../../hooks/useDeleteNote'
import { useUpdateAppointment } from '../../hooks/useUpdateAppointment'
import { useUpdateAppointmentStatus } from '../../hooks/useUpdateAppointmentStatus'
import type { Appointment } from '../../types/appointment.types'
import type { Note } from '../../types/note.types'
import type { Operation } from '../../types/operation.types'

interface PatientDetailModalsProps {
  patientId: number
  appointments: Appointment[]
  appointmentDetail: Appointment | undefined
  isAppointmentDetailLoading: boolean
  operationDetail: Operation | undefined
  isOperationDetailLoading: boolean

  /** Which dialogs are currently open, plus the records being edited. */
  open: {
    createAppointment: boolean
    createNote: boolean
    createOperation: boolean
    createAppointmentNote: boolean
    editAppointment: boolean
    editingNote: Note | null
    deletingNote: Note | null
    selectedAppointmentId: number | null
    selectedOperationId: number | null
  }

  /** Open handlers for dialogs launched from the detail modals. */
  onOpen: {
    editAppointment: () => void
    createAppointmentNote: () => void
  }

  /** Called after a note delete succeeds so the list can refresh. */
  onNoteDeleted: () => void

  /** Close handlers — each one respects an in-flight mutation. */
  onClose: {
    createAppointment: () => void
    createNote: () => void
    createOperation: () => void
    createAppointmentNote: () => void
    editAppointment: () => void
    appointmentDetails: () => void
    operationDetails: () => void
    editingNote: () => void
    deletingNote: () => void
  }

  mutations: {
    createAppointment: ReturnType<typeof useCreateAppointment>
    createNote: ReturnType<typeof useCreateNote>
    createOperation: ReturnType<typeof useCreateOperation>
    updateNote: ReturnType<typeof useUpdateNote>
    deleteNote: ReturnType<typeof useDeleteNote>
    updateAppointment: ReturnType<typeof useUpdateAppointment>
    updateAppointmentStatus: ReturnType<typeof useUpdateAppointmentStatus>
  }
}

/**
 * Every dialog opened from the patient record: create/edit appointment,
 * notes, operations and the two detail modals. Kept out of the page so the
 * record itself stays readable (guideline §6).
 */
export function PatientDetailModals({
  patientId,
  appointments,
  appointmentDetail,
  isAppointmentDetailLoading,
  operationDetail,
  isOperationDetailLoading,
  open,
  onOpen,
  onNoteDeleted,
  onClose,
  mutations,
}: PatientDetailModalsProps) {
  const {
    createAppointment,
    createNote,
    createOperation,
    updateNote,
    deleteNote,
    updateAppointment,
    updateAppointmentStatus,
  } = mutations

  return (
    <>
      <Modal
        isOpen={open.createAppointment}
        title="Create appointment"
        onClose={onClose.createAppointment}
      >
        <AppointmentForm
          isSubmitting={createAppointment.isPending}
          onSubmit={(values) => {
            createAppointment.mutate({
              patientId,
              scheduledAt: values.scheduledAt,
              durationMinutes: values.durationMinutes,
              reason: values.reason,
            })
          }}
        />
      </Modal>

      <Modal
        isOpen={open.createNote}
        title="Add clinical note"
        onClose={onClose.createNote}
      >
        <NoteForm
          appointments={appointments}
          isSubmitting={createNote.isPending}
          onSubmit={(values) => {
            createNote.mutate({
              patientId,
              appointmentId: values.appointmentId,
              content: values.content,
            })
          }}
        />
      </Modal>

      <Modal
        isOpen={open.createOperation}
        title="Add operation"
        onClose={onClose.createOperation}
      >
        <OperationForm
          patientId={patientId}
          appointments={appointments}
          isSubmitting={createOperation.isPending}
          onSubmit={(values) => {
            createOperation.mutate(values)
          }}
        />
      </Modal>

      <Modal
        isOpen={Boolean(open.editingNote)}
        title="Edit clinical note"
        onClose={onClose.editingNote}
      >
        {open.editingNote && (
          <EditNoteForm
            initialContent={open.editingNote.content}
            isSubmitting={updateNote.isPending}
            onSubmit={(content) => {
              updateNote.mutate({
                noteId: open.editingNote!.id,
                content,
              })
            }}
          />
        )}
      </Modal>

      <ConfirmDialog
        isOpen={Boolean(open.deletingNote)}
        title="Delete clinical note"
        description="This note will be permanently removed. If it was created by another doctor, the clinic will block this action and the note will stay in the record."
        confirmLabel="Delete note"
        isConfirming={deleteNote.isPending}
        onClose={onClose.deletingNote}
        onConfirm={() => {
          if (!open.deletingNote) return

          deleteNote.mutate(open.deletingNote.id, {
            onSuccess: onNoteDeleted,
          })
        }}
      />

      <AppointmentDetailsModal
        isOpen={open.selectedAppointmentId !== null}
        appointment={appointmentDetail}
        isLoading={isAppointmentDetailLoading}
        isSubmitting={updateAppointmentStatus.isPending}
        onClose={onClose.appointmentDetails}
        onEdit={onOpen.editAppointment}
        onAddNote={onOpen.createAppointmentNote}
        onChangeStatus={(status) => {
          if (open.selectedAppointmentId === null) return

          updateAppointmentStatus.mutate({
            appointmentId: open.selectedAppointmentId,
            status,
          })
        }}
      />

      <OperationDetailsModal
        isOpen={open.selectedOperationId !== null}
        operation={operationDetail}
        isLoading={isOperationDetailLoading}
        appointments={appointments}
        onClose={onClose.operationDetails}
      />

      <Modal
        isOpen={open.editAppointment && Boolean(appointmentDetail)}
        title="Edit appointment"
        onClose={onClose.editAppointment}
      >
        {appointmentDetail && (
          <EditAppointmentForm
            appointment={appointmentDetail}
            isSubmitting={updateAppointment.isPending}
            onSubmit={(values) => {
              if (open.selectedAppointmentId === null) return

              updateAppointment.mutate({
                appointmentId: open.selectedAppointmentId,
                payload: {
                  patientId: appointmentDetail.patientId,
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
          open.createAppointmentNote &&
          open.selectedAppointmentId !== null &&
          Boolean(appointmentDetail)
        }
        title="Add appointment note"
        onClose={onClose.createAppointmentNote}
      >
        <NoteForm
          appointments={appointments}
          isSubmitting={createNote.isPending}
          onSubmit={(values) => {
            if (!appointmentDetail) return

            createNote.mutate({
              patientId: appointmentDetail.patientId,
              appointmentId: appointmentDetail.id,
              content: values.content,
            })
          }}
        />
      </Modal>
    </>
  )
}

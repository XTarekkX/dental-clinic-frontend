import { useMemo, useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import type { Appointment } from '../../types/appointment.types'
import type {
  Operation,
  OperationStatus,
} from '../../types/operation.types'
import { formatDateTime } from '../../utils/formatters'
import {
  getNextOperationStatuses,
  operationStatusDescriptions,
  operationStatusLabels,
} from '../../utils/operationStatus'
import { Modal } from './Modal'
import { ConfirmDialog } from './ConfirmDialog'
import { LoadingSpinner } from './LoadingSpinner'
import { EditOperationForm } from '../forms/EditOperationForm'
import { useUpdateOperation } from '../../hooks/useUpdateOperation'
import { useUpdateOperationStatus } from '../../hooks/useUpdateOperationStatus'
import { useDeleteOperation } from '../../hooks/useDeleteOperation'
import { useAuthStore } from '../../store/authStore'
import { canManageDoctorOwnedRecord } from '../../utils/ownership'

interface OperationDetailsModalProps {
  isOpen: boolean
  operation?: Operation
  isLoading?: boolean
  appointments?: Appointment[]
  onClose: () => void
}

const statusClassMap: Record<OperationStatus, string> = {
  PLANNED: 'bg-blue-50 text-blue-700',
  IN_PROGRESS: 'bg-orange-50 text-orange-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
}

export function OperationDetailsModal({
  isOpen,
  operation,
  isLoading = false,
  appointments = [],
  onClose,
}: OperationDetailsModalProps) {
  const [isEditing, setIsEditing] = useState(false)
  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const user = useAuthStore((state) => state.user)
  const canManageOperation = canManageDoctorOwnedRecord(user, operation)
  const operationAppointmentId = operation?.appointmentId ?? null

  const linkedAppointment = useMemo(() => {
    if (!operationAppointmentId) return null

    return (
      appointments.find(
        (appointment) => appointment.id === operationAppointmentId,
      ) ?? null
    )
  }, [appointments, operationAppointmentId])

  const nextStatuses = operation
    ? getNextOperationStatuses(operation.status)
    : []

  const updateOperationMutation = useUpdateOperation({
    patientId: operation?.patientId,
    operationId: operation?.id,
    onSuccess: () => {
      setIsEditing(false)
    },
  })

  const updateStatusMutation = useUpdateOperationStatus({
    patientId: operation?.patientId,
    operationId: operation?.id,
  })

  const deleteOperationMutation = useDeleteOperation({
    patientId: operation?.patientId,
    operationId: operation?.id,
    onSuccess: () => {
      setIsDeleteOpen(false)
      setIsEditing(false)
      onClose()
    },
  })

  const handleClose = () => {
    if (
      updateOperationMutation.isPending ||
      updateStatusMutation.isPending ||
      deleteOperationMutation.isPending
    ) {
      return
    }

    setIsEditing(false)
    setIsDeleteOpen(false)
    onClose()
  }

  return (
    <>
      <Modal
        isOpen={isOpen}
        title={isEditing ? 'Edit operation' : 'Operation details'}
        onClose={handleClose}
      >
        {isLoading ? (
          <div className="p-8">
            <LoadingSpinner />
          </div>
        ) : !operation ? (
          <div className="p-6">
            <div className="rounded-lg border border-red-200 bg-red-50 p-5">
              <h3 className="text-sm font-medium text-red-700">
                Operation not found
              </h3>
              <p className="mt-1 text-sm text-red-600">
                The selected operation could not be loaded.
              </p>
            </div>
          </div>
        ) : isEditing && canManageOperation ? (
          <EditOperationForm
            operation={operation}
            appointments={appointments}
            isSubmitting={updateOperationMutation.isPending}
            onSubmit={(payload) => {
              updateOperationMutation.mutate({
                operationId: operation.id,
                payload,
              })
            }}
          />
        ) : (
          <div className="space-y-5 p-5 sm:p-6">
            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-lg font-medium text-slate-900">
                    {operation.operationType}
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-slate-600">
                    {operation.dentalProblem || 'No dental problem recorded'}
                  </p>
                </div>

                <span
                  className={[
                    'inline-flex w-fit rounded-md px-2 py-0.5 text-xs font-medium',
                    statusClassMap[operation.status],
                  ].join(' ')}
                >
                  {operationStatusLabels[operation.status]}
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500">
                {operationStatusDescriptions[operation.status]}
              </p>
            </section>

            <section className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Doctor</p>
                <p className="mt-1 text-sm text-slate-900">
                  {operation.doctorFullName}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Tooth</p>
                <p className="mt-1 text-sm text-slate-900">
                  {operation.toothNumber || '—'}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Created</p>
                <p className="mt-1 text-sm text-slate-900">
                  {formatDateTime(operation.createdAt)}
                </p>
              </div>

              <div className="rounded-lg border border-slate-200 bg-white p-4">
                <p className="text-xs text-slate-500">Linked appointment</p>
                {linkedAppointment ? (
                  <p className="mt-1 text-sm leading-6 text-slate-900">
                    #{linkedAppointment.id} —{' '}
                    {formatDateTime(linkedAppointment.scheduledAt)}
                    <br />
                    {linkedAppointment.reason}
                  </p>
                ) : operation.appointmentId ? (
                  <p className="mt-1 text-sm text-slate-900">
                    Appointment #{operation.appointmentId}
                  </p>
                ) : (
                  <p className="mt-1 text-sm text-slate-500">
                    No appointment linked
                  </p>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm font-medium text-slate-900">Treatment plan</p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {operation.treatmentPlan || 'No treatment plan recorded'}
              </p>

              {operation.notes && (
                <>
                  <p className="mt-4 text-sm font-medium text-slate-900">Notes</p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {operation.notes}
                  </p>
                </>
              )}
            </section>

            {canManageOperation && (
              <>
                <section className="rounded-lg border border-slate-200 bg-slate-50 p-5">
                  <h4 className="text-sm font-medium text-slate-900">
                    Status actions
                  </h4>

                  {nextStatuses.length === 0 ? (
                    <p className="mt-2 text-sm text-slate-500">
                      This operation is completed. No further status actions are
                      available.
                    </p>
                  ) : (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {nextStatuses.map((status) => (
                        <button
                          key={status}
                          type="button"
                          disabled={updateStatusMutation.isPending}
                          onClick={() => {
                            updateStatusMutation.mutate({
                              operationId: operation.id,
                              status,
                            })
                          }}
                          className="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          Mark as {operationStatusLabels[status]}
                        </button>
                      ))}
                    </div>
                  )}
                </section>

                <div className="flex flex-col gap-3 border-t border-slate-200 pt-5 sm:flex-row sm:justify-end">
                  <button
                    type="button"
                    onClick={() => setIsDeleteOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 bg-white px-4 py-2 text-sm font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Delete
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
                  >
                    <Edit3 className="h-4 w-4" />
                    Edit operation
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>

      <ConfirmDialog
        isOpen={canManageOperation && isDeleteOpen}
        title="Delete operation"
        description="This operation will be permanently removed from the patient record. This cannot be undone."
        confirmLabel="Delete Operation"
        isConfirming={deleteOperationMutation.isPending}
        onClose={() => {
          if (!deleteOperationMutation.isPending) {
            setIsDeleteOpen(false)
          }
        }}
        onConfirm={() => {
          if (!operation || !canManageOperation) return
          deleteOperationMutation.mutate(operation.id)
        }}
      />
    </>
  )
}

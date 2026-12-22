import { useMemo, useState } from 'react'
import { Edit3, Trash2 } from 'lucide-react'
import type { Appointment } from '../../types/appointment.types'
import type { Operation } from '../../types/operation.types'
import { formatDateTime } from '../../utils/formatters'
import { operationStatusClasses } from '../../utils/status'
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
            <div className="rounded-lg border border-clay-200 bg-clay-50 p-5">
              <h3 className="text-sm font-medium text-clay-700">
                Operation not found
              </h3>
              <p className="mt-1 text-sm text-clay-600">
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
                  'inline-flex w-fit rounded-md px-2 py-1 text-xs font-medium',
                  operationStatusClasses[operation.status],
                ].join(' ')}
              >
                {operationStatusLabels[operation.status]}
              </span>
            </div>

            <p className="text-sm leading-6 text-slate-500">
              {operationStatusDescriptions[operation.status]}
            </p>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs text-slate-500">Doctor</p>
                <p className="mt-1 text-sm text-slate-900">
                  {operation.doctorFullName}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Tooth</p>
                <p className="mt-1 text-sm text-slate-900">
                  {operation.toothNumber || '—'}
                </p>
              </div>

              <div>
                <p className="text-xs text-slate-500">Created</p>
                <p className="mt-1 text-sm text-slate-900">
                  {formatDateTime(operation.createdAt)}
                </p>
              </div>

              <div>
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
            </div>

            <div>
              <p className="text-sm font-medium text-slate-900">
                Treatment plan
              </p>
              <p className="mt-1 text-sm leading-6 text-slate-700">
                {operation.treatmentPlan || 'No treatment plan recorded'}
              </p>

              {operation.notes && (
                <>
                  <p className="mt-4 text-sm font-medium text-slate-900">
                    Notes
                  </p>
                  <p className="mt-1 text-sm leading-6 text-slate-700">
                    {operation.notes}
                  </p>
                </>
              )}
            </div>

            {canManageOperation && (
              <>
                <div className="border-t border-slate-200 pt-4">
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
                          className="inline-flex items-center justify-center rounded-lg border border-slate-400 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
                        >
                          Mark as {operationStatusLabels[status]}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-col-reverse gap-4 pt-1 sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                  <button
                    type="button"
                    onClick={() => setIsDeleteOpen(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-clay-200 bg-white px-4 py-3 text-sm font-medium text-clay-600 transition hover:bg-clay-50"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                    Delete operation
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsEditing(true)}
                    className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-700"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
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
        confirmLabel="Delete operation"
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

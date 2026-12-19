import { Plus } from 'lucide-react'
import type { Operation } from '../../types/operation.types'
import { EmptyState } from './EmptyState'
import { formatDateTime } from '../../utils/formatters'

interface AppointmentOperationsSectionProps {
  operations: Operation[]
  canAddOperation: boolean
  onAddOperation: () => void
}

const statusClassMap: Record<Operation['status'], string> = {
  PLANNED: 'bg-blue-50 text-blue-700',
  IN_PROGRESS: 'bg-orange-50 text-orange-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
}

export function AppointmentOperationsSection({
  operations,
  canAddOperation,
  onAddOperation,
}: AppointmentOperationsSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {operations.length} operation{operations.length !== 1 ? 's' : ''}
        </p>

        {canAddOperation && (
          <button
            type="button"
            onClick={onAddOperation}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add operation
          </button>
        )}
      </div>

      {operations.length === 0 ? (
        <EmptyState
          title="No operations for this appointment"
          description={
            canAddOperation
              ? 'Add a treatment for this visit.'
              : 'No operations were linked to this appointment.'
          }
        />
      ) : (
        <div className="space-y-3">
          {operations.map((operation) => (
            <article
              key={operation.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-medium text-slate-900">
                  {operation.operationType}
                </h3>
                <span
                  className={[
                    'inline-flex rounded-md px-2 py-0.5 text-xs font-medium',
                    statusClassMap[operation.status],
                  ].join(' ')}
                >
                  {operation.status}
                </span>
              </div>

              {operation.dentalProblem && (
                <p className="mt-1 text-sm text-slate-600">
                  {operation.dentalProblem}
                </p>
              )}

              <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500">
                {operation.toothNumber && <span>Tooth: {operation.toothNumber}</span>}
                <span>{operation.doctorFullName}</span>
                <span>{formatDateTime(operation.createdAt)}</span>
                {operation.performedAt && (
                  <span>Performed: {formatDateTime(operation.performedAt)}</span>
                )}
              </div>

              {(operation.treatmentPlan || operation.notes) && (
                <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">
                  {operation.treatmentPlan && (
                    <div>
                      <p className="font-medium text-slate-900">Treatment plan</p>
                      <p className="mt-1 leading-6">{operation.treatmentPlan}</p>
                    </div>
                  )}
                  {operation.notes && (
                    <div className="mt-2">
                      <p className="font-medium text-slate-900">Notes</p>
                      <p className="mt-1 leading-6">{operation.notes}</p>
                    </div>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
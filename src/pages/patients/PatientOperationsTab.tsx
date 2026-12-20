import type { Operation } from '../../types/operation.types'
import { EmptyState } from '../../components/common/EmptyState'
import { formatDateTime } from '../../utils/formatters'
import {
  operationStatusClasses,
  operationStatusLabels,
} from '../../utils/status'

interface PatientOperationsTabProps {
  operations: Operation[]
  onSelectOperation?: (operationId: number) => void
  /** Shown as the empty-state call to action (guideline §5). */
  onCreateOperation?: () => void
}

export function PatientOperationsTab({
  operations,
  onSelectOperation,
  onCreateOperation,
}: PatientOperationsTabProps) {
  if (operations.length === 0) {
    return (
      <EmptyState
        title="No operations found"
        description="Treatment operations for this patient will appear here."
        actionLabel={onCreateOperation ? 'New operation' : undefined}
        onAction={onCreateOperation}
      />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        {operations.length} operation{operations.length !== 1 ? 's' : ''}
      </p>

      <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {operations.map((operation) => (
          <button
            key={operation.id}
            type="button"
            onClick={() => onSelectOperation?.(operation.id)}
            className="block w-full px-4 py-4 text-left transition hover:bg-slate-50"
          >
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm font-medium text-slate-900">
                  {operation.operationType}
                </h3>
                <span
                  className={[
                    'inline-flex rounded-md px-2 py-1 text-xs font-medium',
                    operationStatusClasses[operation.status],
                  ].join(' ')}
                >
                  {operationStatusLabels[operation.status]}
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
            </div>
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
          </button>
        ))}
      </div>
    </div>
  )
}
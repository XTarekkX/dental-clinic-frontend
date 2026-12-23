import { useState } from 'react'
import { ChevronDown } from 'lucide-react'
import type { Operation } from '../../types/operation.types'
import { EmptyState } from '../../components/common/EmptyState'
import { formatDateTime } from '../../utils/formatters'
import { ghostCompactButtonClassName } from '../../utils/formStyles'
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
  const [expandedId, setExpandedId] = useState<number | null>(null)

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
    <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white">
      {operations.map((operation) => {
        const isExpanded = expandedId === operation.id
        const panelId = `operation-panel-${operation.id}`

        return (
          <div key={operation.id}>
            <button
              type="button"
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() =>
                setExpandedId(isExpanded ? null : operation.id)
              }
              className="flex w-full items-center gap-3 px-4 py-4 text-left transition-colors duration-fast ease-fluid hover:bg-slate-50 active:bg-slate-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500"
            >
              <span className="min-w-0 flex-1">
                <span className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-medium text-slate-900">
                    {operation.operationType}
                  </span>
                  <span
                    className={[
                      'inline-flex rounded-md px-2 py-1 text-xs font-medium',
                      operationStatusClasses[operation.status],
                    ].join(' ')}
                  >
                    {operationStatusLabels[operation.status]}
                  </span>
                </span>

                <span className="mt-1 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  {operation.toothNumber && (
                    <span>Tooth: {operation.toothNumber}</span>
                  )}
                  <span>{formatDateTime(operation.createdAt)}</span>
                </span>
              </span>

              <ChevronDown
                className={[
                  'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-fast ease-fluid',
                  isExpanded ? 'rotate-180' : '',
                ].join(' ')}
                aria-hidden="true"
              />
            </button>

            <div id={panelId} hidden={!isExpanded} className="px-4 pb-4">
              <div className="space-y-3 rounded-lg bg-slate-50 p-3">
                {operation.dentalProblem && (
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Dental problem
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {operation.dentalProblem}
                    </p>
                  </div>
                )}

                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-600">
                  <span>{operation.doctorFullName}</span>
                  {operation.performedAt && (
                    <span>Performed: {formatDateTime(operation.performedAt)}</span>
                  )}
                </div>

                {operation.treatmentPlan && (
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Treatment plan
                    </p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {operation.treatmentPlan}
                    </p>
                  </div>
                )}

                {operation.notes && (
                  <div>
                    <p className="text-sm font-medium text-slate-900">Notes</p>
                    <p className="mt-1 text-sm leading-6 text-slate-700">
                      {operation.notes}
                    </p>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => onSelectOperation?.(operation.id)}
                  className={`min-h-[40px] ${ghostCompactButtonClassName}`}
                >
                  Details &amp; actions
                </button>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

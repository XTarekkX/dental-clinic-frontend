import type { ReactNode } from 'react'
import { primaryCompactButtonClassName } from '../../utils/formStyles'
import { cardTitleClassName } from '../../utils/typeStyles'

interface EmptyStateProps {
  title: string
  description: string
  icon?: ReactNode
  actionLabel?: string
  onAction?: () => void
}

export function EmptyState({
  title,
  description,
  icon,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  return (
    <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 p-8 text-center">
      {icon && (
        <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center text-slate-500">
          {icon}
        </div>
      )}

      <h3 className={cardTitleClassName}>{title}</h3>
      <p className="mt-1 text-sm text-slate-500">{description}</p>

      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className={`mt-4 min-h-[40px] ${primaryCompactButtonClassName}`}
        >
          {actionLabel}
        </button>
      )}
    </div>
  )
}
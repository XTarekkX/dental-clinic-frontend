import { ChevronLeft, ChevronRight } from 'lucide-react'
import { secondaryCompactButtonClassName } from '../../utils/formStyles'

interface PaginationProps {
  page: number
  totalPages: number
  totalElements: number
  onPageChange: (page: number) => void
}

export function Pagination({
  page,
  totalPages,
  totalElements,
  onPageChange,
}: PaginationProps) {
  if (totalPages <= 1) {
    return null
  }

  return (
    <div className="flex flex-col gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
      <p className="text-sm text-slate-500">
        Total: <span className="font-medium text-slate-900">{totalElements}</span>
      </p>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={page === 0}
          title={page === 0 ? "You're on the first page" : 'Previous page'}
          className={`min-h-[40px] ${secondaryCompactButtonClassName}`}
        >
          <ChevronLeft className="h-4 w-4" aria-hidden="true" />
          Previous
        </button>

        <span className="px-3 py-2 text-sm text-slate-600">
          Page <span className="font-medium text-slate-900">{page + 1}</span> of {totalPages}
        </span>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={page + 1 >= totalPages}
          title={
            page + 1 >= totalPages
              ? "You're on the last page"
              : 'Next page'
          }
          className={`min-h-[40px] ${secondaryCompactButtonClassName}`}
        >
          Next
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  )
}
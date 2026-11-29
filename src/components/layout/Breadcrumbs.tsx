import { ChevronRight } from 'lucide-react'
import { Link } from 'react-router-dom'
import type { Crumb } from '../../router/routeMeta'

interface BreadcrumbsProps {
  crumbs: Crumb[]
}

export function Breadcrumbs({ crumbs }: BreadcrumbsProps) {
  if (crumbs.length <= 1) return null

  return (
    <nav
      aria-label="Breadcrumb"
      className="mt-2 flex flex-wrap items-center gap-1 text-xs text-slate-400"
    >
      {crumbs.map((crumb, index) => {
        const isLast = index === crumbs.length - 1

        return (
          <span
            key={`${crumb.label}-${index}`}
            className="inline-flex items-center gap-1"
          >
            {index > 0 && <ChevronRight className="h-3 w-3" />}
            {crumb.to && !isLast ? (
              <Link
                to={crumb.to}
                className="transition hover:text-emerald-700 hover:underline"
              >
                {crumb.label}
              </Link>
            ) : (
              <span
                aria-current={isLast ? 'page' : undefined}
                className={isLast ? 'font-medium text-slate-600' : undefined}
              >
                {crumb.label}
              </span>
            )}
          </span>
        )
      })}
    </nav>
  )
}

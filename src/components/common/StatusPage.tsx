import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../utils/constants'
import { pageTitleClassName } from '../../utils/typeStyles'
import { primaryButtonClassName } from '../../utils/formStyles'

interface StatusPageProps {
  code: string
  title: string
  description: string
  primaryLabel?: string
  primaryTo?: string
  icon?: ReactNode
}

export function StatusPage({
  code,
  title,
  description,
  primaryLabel = 'Back to dashboard',
  primaryTo = APP_ROUTES.dashboard,
  icon,
}: StatusPageProps) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-lg rounded-lg bg-white p-8 text-center border border-slate-200">
        {icon ? (
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center text-slate-500">
            {icon}
          </div>
        ) : null}

        <p className="text-sm font-medium text-slate-500">
          {code}
        </p>
        <h1 className={`mt-2 ${pageTitleClassName}`}>
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {description}
        </p>

        <Link
          to={primaryTo}
          className={`mt-6 ${primaryButtonClassName}`}
        >
          {primaryLabel}
        </Link>
      </div>
    </div>
  )
}

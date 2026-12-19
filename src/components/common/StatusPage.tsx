import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { APP_ROUTES } from '../../utils/constants'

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
          <div className="mx-auto mb-4 flex h-10 w-10 items-center justify-center text-slate-400">
            {icon}
          </div>
        ) : null}

        <p className="text-sm font-medium text-emerald-600">
          {code}
        </p>
        <h1 className="mt-2 text-xl font-semibold text-slate-900">
          {title}
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          {description}
        </p>

        <Link
          to={primaryTo}
          className="mt-6 inline-flex items-center justify-center rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
        >
          {primaryLabel}
        </Link>
      </div>
    </div>
  )
}

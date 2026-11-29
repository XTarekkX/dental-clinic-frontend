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
    <div className="flex min-h-screen items-center justify-center bg-slate-100 px-4">
      <div className="w-full max-w-lg rounded-3xl bg-white p-8 text-center shadow-sm ring-1 ring-slate-200 sm:p-10">
        {icon ? (
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            {icon}
          </div>
        ) : null}

        <p className="text-sm font-bold uppercase tracking-[0.2em] text-emerald-600">
          {code}
        </p>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-900">
          {title}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {description}
        </p>

        <Link
          to={primaryTo}
          className="mt-7 inline-flex items-center justify-center rounded-2xl bg-emerald-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-700"
        >
          {primaryLabel}
        </Link>
      </div>
    </div>
  )
}

import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, Copy, RefreshCw } from 'lucide-react'
import { toAppError } from '../../utils/apiErrors'
import { getErrorAction, getErrorNote } from '../../utils/errorActions'

interface ErrorStateProps {
  error: unknown
  title?: string
  note?: string
  onRetry?: () => void
}

export function ErrorState({
  error,
  title = "We couldn't load this right now",
  note,
  onRetry,
}: ErrorStateProps) {
  const [copied, setCopied] = useState(false)
  const appError = toAppError(error)
  const action = getErrorAction(appError.code)
  const noteText = note ?? getErrorNote(appError) ?? action?.note ?? null

  // Only named, safe fields — never raw response JSON.
  const details = [
    `Code: ${appError.code ?? 'unknown'}`,
    `Request ID: ${appError.requestId ?? 'unavailable'}`,
    `Path: ${appError.path ?? 'unavailable'}`,
    `Time: ${appError.timestamp ?? 'unavailable'}`,
  ].join('\n')

  const copyDetails = async () => {
    if (!navigator.clipboard) return
    try {
      await navigator.clipboard.writeText(details)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="rounded-2xl border border-red-100 bg-red-50/40 p-6 text-center">
      <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-red-500 shadow-sm">
        <AlertTriangle className="h-6 w-6" />
      </div>

      <h3 className="text-base font-semibold text-slate-900">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-sm text-slate-600">
        {appError.message}
      </p>

      {(onRetry || action?.to) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-2xl bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          )}

          {action?.to && (
            <Link
              to={action.to}
              className="inline-flex items-center rounded-2xl border border-emerald-200 bg-white px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              {action.label}
            </Link>
          )}
        </div>
      )}

      {noteText && (
        <p className="mx-auto mt-4 max-w-md text-xs text-slate-500">
          {noteText}
        </p>
      )}

      <details className="mx-auto mt-5 max-w-md text-left">
        <summary className="cursor-pointer text-xs font-medium text-slate-500 hover:text-slate-700">
          Technical details
        </summary>

        <div className="mt-3 rounded-xl border border-slate-200 bg-white p-3">
          <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-600">
            {details}
          </pre>
          <button
            type="button"
            onClick={copyDetails}
            className="mt-3 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied' : 'Copy details'}
          </button>
        </div>
      </details>
    </div>
  )
}

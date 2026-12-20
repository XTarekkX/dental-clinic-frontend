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
    <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center text-red-500">
        <AlertTriangle className="h-5 w-5" />
      </div>

      <h3 className="text-sm font-medium text-slate-900">{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
        {appError.message}
      </p>

      {(onRetry || action?.to) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          )}

          {action?.to && (
            <Link
              to={action.to}
              className="inline-flex items-center rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
            >
              {action.label}
            </Link>
          )}
        </div>
      )}

      {noteText && (
        <p className="mx-auto mt-3 max-w-md text-xs text-slate-500">
          {noteText}
        </p>
      )}

      <details className="mx-auto mt-4 max-w-md text-left">
        <summary className="cursor-pointer text-xs text-slate-500 hover:text-slate-700">
          Technical details
        </summary>

        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
          <pre className="whitespace-pre-wrap break-words font-mono text-[11px] leading-relaxed text-slate-600">
            {details}
          </pre>
          <button
            type="button"
            onClick={copyDetails}
            className="mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50"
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

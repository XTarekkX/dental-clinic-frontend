import { useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertTriangle, Check, Copy, RefreshCw } from 'lucide-react'
import { toAppError } from '../../utils/apiErrors'
import { getErrorAction, getErrorNote } from '../../utils/errorActions'
import { primaryCompactButtonClassName, secondaryCompactButtonClassName } from '../../utils/formStyles'
import { cardTitleClassName } from '../../utils/typeStyles'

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
    <div className="rounded-lg border border-clay-200 bg-clay-50 p-6 text-center">
      <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center text-clay-500">
        <AlertTriangle className="h-5 w-5" />
      </div>

      <h3 className={cardTitleClassName}>{title}</h3>
      <p className="mx-auto mt-1 max-w-md text-sm text-slate-600">
        {appError.message}
      </p>

      {(onRetry || action?.to) && (
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          {onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className={primaryCompactButtonClassName}
            >
              <RefreshCw className="h-4 w-4" />
              Try again
            </button>
          )}

          {action?.to && (
            <Link
              to={action.to}
              className={secondaryCompactButtonClassName}
            >
              {action.label}
            </Link>
          )}
        </div>
      )}

      {noteText && (
        <p className="mx-auto mt-3 max-w-md text-xs text-slate-600">
          {noteText}
        </p>
      )}

      <details className="mx-auto mt-4 max-w-md text-left">
        <summary className="cursor-pointer text-xs text-slate-600 hover:text-slate-900">
          Technical details
        </summary>

        <div className="mt-2 rounded-lg border border-slate-200 bg-white p-3">
          <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed text-slate-600">
            {details}
          </pre>
          <button
            type="button"
            onClick={copyDetails}
            className="mt-2 inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium text-brand-700 transition-[background-color,transform] duration-fast ease-fluid hover:bg-brand-50 active:scale-[0.97] active:bg-brand-100"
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

import { createContext, useContext, useEffect } from 'react'
import type {
  FieldPath,
  FieldValues,
  UseFormClearErrors,
  UseFormSetError,
} from 'react-hook-form'
import type { ApiFieldError, AppError } from '../types/common.types'

export interface ServerErrorState {
  fieldErrors: ApiFieldError[]
  summary: string | null
  nonce: number
}

export const EMPTY_SERVER_ERROR: ServerErrorState = {
  fieldErrors: [],
  summary: null,
  nonce: 0,
}

export interface ServerErrorsContextValue extends ServerErrorState {
  report: (error: unknown, fallbackMessage: string) => AppError
  clear: () => void
}

export const ServerErrorsContext =
  createContext<ServerErrorsContextValue | null>(null)

export function useServerErrors() {
  const context = useContext(ServerErrorsContext)
  if (!context) {
    throw new Error('useServerErrors must be used inside ServerErrorsProvider')
  }
  return context
}

/** Spring uses items[0].field; react-hook-form uses items.0.field. */
export const toFormFieldName = (field: string) =>
  field.replace(/\[(\d+)\]/g, '.$1')

/** Puts the latest server field errors onto a form and focuses the first one. */
export function useApplyServerErrors<TFieldValues extends FieldValues>(
  setError: UseFormSetError<TFieldValues>,
  clearErrors: UseFormClearErrors<TFieldValues>,
) {
  const { fieldErrors, summary, nonce, clear } = useServerErrors()

  useEffect(() => {
    if (!nonce || fieldErrors.length === 0) return

    fieldErrors.forEach((fieldError, index) => {
      const name = toFormFieldName(fieldError.field) as FieldPath<TFieldValues>
      setError(
        name,
        { type: 'server', message: fieldError.message },
        { shouldFocus: index === 0 },
      )

      // Controller-driven selects have no RHF ref; focus their DOM input by id.
      if (index === 0) {
        const element = document.getElementById(name) as HTMLElement | null
        element?.focus()
      }
    })
  }, [nonce, fieldErrors, setError])

  useEffect(() => () => clearErrors(), [clearErrors])
  useEffect(() => () => clear(), [clear])

  return { summary, fieldErrors }
}

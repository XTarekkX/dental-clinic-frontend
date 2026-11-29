import { useCallback, useMemo, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { toAppError } from '../utils/apiErrors'
import {
  EMPTY_SERVER_ERROR,
  ServerErrorsContext,
} from './serverErrorsStore'

export function ServerErrorsProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(EMPTY_SERVER_ERROR)

  const report = useCallback((error: unknown, fallbackMessage: string) => {
    const appError = toAppError(error)
    const summary = appError.fieldErrors.length
      ? 'Please check the highlighted fields and try again.'
      : appError.message || fallbackMessage

    setState({
      fieldErrors: appError.fieldErrors,
      summary,
      nonce: Date.now(),
    })
    toast.error(summary)
    return appError
  }, [])

  const clear = useCallback(() => setState(EMPTY_SERVER_ERROR), [])

  const value = useMemo(
    () => ({ ...state, report, clear }),
    [state, report, clear],
  )

  return (
    <ServerErrorsContext.Provider value={value}>
      {children}
    </ServerErrorsContext.Provider>
  )
}

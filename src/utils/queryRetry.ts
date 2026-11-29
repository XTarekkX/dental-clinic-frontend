import { toAppError } from './apiErrors'

/** Retry transient failures only; 4xx errors fail immediately. */
export const shouldRetryQuery = (failureCount: number, error: unknown) => {
  if (failureCount >= 2) return false
  const { status } = toAppError(error)
  return status === null || status >= 500
}

export const retryDelay = (attempt: number) =>
  Math.min(1000 * 2 ** attempt, 4000)

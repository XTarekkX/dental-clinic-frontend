import axios, { type AxiosError } from 'axios'
import type {
  ApiErrorResponse,
  ApiFieldError,
  AppError,
} from '../types/common.types'

/** Axios error enriched by the response interceptor. */
export type AppAxiosError = AxiosError & { appError?: AppError }

export const NETWORK_ERROR_MESSAGE =
  'Cannot reach the server. Check your connection and try again.'

const SERVER_STARTING_MESSAGE =
  'The clinic server is starting up — this usually takes a few seconds.'

const STATUS_FALLBACKS: Record<number, string> = {
  400: "The request wasn't valid. Check the details and try again.",
  401: 'Your session has expired. Please sign in again.',
  403: "You don't have access to perform this action.",
  404: "We couldn't find what you were looking for.",
  405: "This action isn't supported for that request.",
  409: 'That change conflicts with existing records. Check the details and try again.',
  422: "That change can't be made right now. Check the details and try again.",
  500: 'Something went wrong. Please try again.',
}

const WAKING_STATUSES = new Set([502, 503, 504])

const isApiErrorResponse = (value: unknown): value is ApiErrorResponse => {
  if (!value || typeof value !== 'object') return false
  const candidate = value as Partial<ApiErrorResponse>
  return (
    typeof candidate.message === 'string' && typeof candidate.status === 'number'
  )
}

const stringOrNull = (value: unknown): string | null =>
  typeof value === 'string' && value.trim() ? value : null

const normalizeFieldErrors = (value: unknown): ApiFieldError[] => {
  if (!Array.isArray(value)) return []
  return value.filter(
    (entry): entry is ApiFieldError =>
      !!entry &&
      typeof entry === 'object' &&
      typeof (entry as ApiFieldError).field === 'string' &&
      typeof (entry as ApiFieldError).message === 'string',
  )
}

const normalizeContext = (value: unknown): Record<string, unknown> =>
  value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}

const resolveMessage = (status: number | null, backendMessage: string | null) => {
  if (status === null) return NETWORK_ERROR_MESSAGE
  if (WAKING_STATUSES.has(status)) return SERVER_STARTING_MESSAGE
  if (backendMessage) return backendMessage
  return STATUS_FALLBACKS[status] ?? 'Something went wrong. Please try again.'
}

/**
 * Turns any thrown value into one predictable object for the UI.
 * Pure: no store access, no logging, no mutation of the input.
 */
export function toAppError(error: unknown): AppError {
  if (!axios.isAxiosError(error)) {
    return {
      message:
        error instanceof Error && error.message.trim()
          ? error.message
          : 'Something went wrong. Please try again.',
      code: null,
      status: null,
      requestId: null,
      path: null,
      timestamp: null,
      fieldErrors: [],
      context: {},
    }
  }

  const status = error.response?.status ?? null
  const data: unknown = error.response?.data
  const apiError = isApiErrorResponse(data) ? data : null
  const backendMessage = apiError ? stringOrNull(apiError.message) : null

  return {
    message: resolveMessage(status, backendMessage),
    code: apiError ? stringOrNull(apiError.code) : null,
    status,
    requestId: apiError ? stringOrNull(apiError.requestId) : null,
    path: apiError ? stringOrNull(apiError.path) : null,
    timestamp: apiError ? stringOrNull(apiError.timestamp) : null,
    fieldErrors: apiError ? normalizeFieldErrors(apiError.fieldErrors) : [],
    context: apiError ? normalizeContext(apiError.context) : {},
  }
}

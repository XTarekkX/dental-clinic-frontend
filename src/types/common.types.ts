export interface ApiFieldError {
  field: string
  message: string
}

/** The JSON shape returned by the backend for every API error. */
export interface ApiErrorResponse {
  success: false
  status: number
  error: string
  code: string
  message: string
  path: string
  timestamp: string
  requestId: string
  fieldErrors: ApiFieldError[]
  context: Record<string, unknown>
}

/** Normalized error shape used by UI components. */
export interface AppError {
  message: string
  code: string | null
  status: number | null
  requestId: string | null
  path: string | null
  timestamp: string | null
  fieldErrors: ApiFieldError[]
  context: Record<string, unknown>
}

export interface PaginatedResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
  last: boolean
}

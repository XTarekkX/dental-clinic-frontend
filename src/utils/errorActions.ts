import { APP_ROUTES } from './constants'
import { formatCurrency, formatDateTime } from './formatters'
import type { AppError } from '../types/common.types'

/** A suggested next step for an error code. No UI concerns in this module. */
export interface ErrorAction {
  label: string
  to?: string
  note?: string
}

const ERROR_ACTIONS: Record<string, ErrorAction> = {
  PATIENT_NOT_FOUND: { label: 'Back to patients', to: APP_ROUTES.patients },
  APPOINTMENT_NOT_FOUND: { label: 'Open calendar', to: APP_ROUTES.appointments },
  INVOICE_NOT_FOUND: { label: 'Back to invoices', to: APP_ROUTES.invoices },
  NOTE_NOT_FOUND: { label: 'Back to patients', to: APP_ROUTES.patients },
  OPERATION_NOT_FOUND: { label: 'Back to patients', to: APP_ROUTES.patients },
  EXPENSE_NOT_FOUND: { label: 'Back to expenses', to: APP_ROUTES.expenses },
  UNAUTHENTICATED: {
    label: 'Sign in again',
    to: APP_ROUTES.login,
    note: 'Signing in again will restore your session.',
  },
  FORBIDDEN: {
    label: 'Back to dashboard',
    to: APP_ROUTES.dashboard,
    note: 'Ask an administrator if you need access to this area.',
  },
  SCHEDULE_CONFLICT: { label: 'Open calendar', to: APP_ROUTES.appointments },
  PAYMENT_EXCEEDS_BALANCE: { label: 'Open invoices', to: APP_ROUTES.invoices },
  INVOICE_NOT_EDITABLE: { label: 'Open invoices', to: APP_ROUTES.invoices },
}

export const getErrorAction = (code: string | null): ErrorAction | null =>
  code ? (ERROR_ACTIONS[code] ?? null) : null

/** Turns safe backend context values into a short, human next-step note. */
export const getErrorNote = (error: AppError): string | null => {
  if (error.code === 'PAYMENT_EXCEEDS_BALANCE') {
    const balance = error.context.balanceDue
    if (typeof balance === 'number' && Number.isFinite(balance)) {
      return `Remaining balance: ${formatCurrency(balance)}. Enter an amount up to that value.`
    }
  }

  if (error.code === 'SCHEDULE_CONFLICT') {
    const start = error.context.conflictingStart
    if (typeof start === 'string' && start.trim()) {
      return `Conflicting appointment starts ${formatDateTime(start)}. Choose another time.`
    }
  }

  return null
}

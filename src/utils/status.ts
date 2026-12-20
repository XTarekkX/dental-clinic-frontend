import type { AppointmentStatus } from '../types/appointment.types'
import type { InvoiceStatus, PaymentMethod } from '../types/invoice.types'
import type { OperationStatus } from '../types/operation.types'

/**
 * Single source of truth for status labels and badge colours.
 *
 * Labels use sentence case (guideline §1). Colour is always paired with a
 * text label so colour is never the only signal (guideline §2).
 */

const BADGE_BASE = 'inline-flex items-center rounded-md px-2 py-1 text-xs font-medium'

/** Sentence-case labels for appointment statuses. */
export const appointmentStatusLabels: Record<AppointmentStatus, string> = {
  OPEN: 'Open',
  CHECKED_IN: 'Checked in',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
  CANCELLED: 'Cancelled',
  NO_SHOW: 'No show',
}

export const appointmentStatusClasses: Record<AppointmentStatus, string> = {
  OPEN: 'bg-blue-50 text-blue-700',
  CHECKED_IN: 'bg-amber-50 text-amber-700',
  IN_PROGRESS: 'bg-orange-50 text-orange-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
  NO_SHOW: 'bg-slate-100 text-slate-700',
}

/** Sentence-case labels for invoice statuses. */
export const invoiceStatusLabels: Record<InvoiceStatus, string> = {
  DRAFT: 'Draft',
  ISSUED: 'Issued',
  PARTIALLY_PAID: 'Partially paid',
  PAID: 'Paid',
  CANCELLED: 'Cancelled',
}

export const invoiceStatusClasses: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  ISSUED: 'bg-blue-50 text-blue-700',
  PARTIALLY_PAID: 'bg-amber-50 text-amber-700',
  PAID: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
}

/** Sentence-case labels for operation statuses. */
export const operationStatusLabels: Record<OperationStatus, string> = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}

export const operationStatusClasses: Record<OperationStatus, string> = {
  PLANNED: 'bg-blue-50 text-blue-700',
  IN_PROGRESS: 'bg-orange-50 text-orange-700',
  COMPLETED: 'bg-emerald-50 text-emerald-700',
}

/**
 * Payment methods are categories, not statuses, so they use neutral slate
 * badges instead of the status colour palette.
 */
export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: 'Cash',
  CARD: 'Card',
}

export const paymentMethodClasses: Record<PaymentMethod, string> = {
  CASH: 'bg-slate-100 text-slate-700',
  CARD: 'bg-slate-100 text-slate-700',
}

export function appointmentStatusBadgeClass(status: AppointmentStatus): string {
  return `${BADGE_BASE} ${appointmentStatusClasses[status]}`
}

export function invoiceStatusBadgeClass(status: InvoiceStatus): string {
  return `${BADGE_BASE} ${invoiceStatusClasses[status]}`
}

export function operationStatusBadgeClass(status: OperationStatus): string {
  return `${BADGE_BASE} ${operationStatusClasses[status]}`
}

export function paymentMethodBadgeClass(method: PaymentMethod): string {
  return `${BADGE_BASE} ${paymentMethodClasses[method]}`
}

/** Sentence-case label for an invoice status select option ('' = all). */
export function invoiceStatusLabel(status: InvoiceStatus | ''): string {
  return status ? invoiceStatusLabels[status] : 'All'
}

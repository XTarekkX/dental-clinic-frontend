import type { AppointmentStatus } from '../types/appointment.types'
import type { InvoiceStatus, PaymentMethod } from '../types/invoice.types'
import type { OperationStatus } from '../types/operation.types'

/**
 * Single source of truth for status labels and badge colours.
 *
 * Labels use sentence case. Colour is always paired with a text label, so
 * colour is never the only signal.
 *
 * Tints are warm so badges sit on porcelain without going cold, and every
 * text/tint pair clears 4.5:1. Hue meaning:
 *   blue   — queued        amber — waiting      orange — under way
 *   green  — done          clay  — cancelled    grey   — inert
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
  OPEN: 'bg-[#EDF2FB] text-[#1D4FA8]',
  CHECKED_IN: 'bg-[#FBF1DF] text-[#8A5A0B]',
  IN_PROGRESS: 'bg-[#FBEDE4] text-[#9A4315]',
  COMPLETED: 'bg-[#E9F4EC] text-[#14714A]',
  CANCELLED: 'bg-clay-50 text-clay-700',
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
  ISSUED: 'bg-[#EDF2FB] text-[#1D4FA8]',
  PARTIALLY_PAID: 'bg-[#FBF1DF] text-[#8A5A0B]',
  PAID: 'bg-[#E9F4EC] text-[#14714A]',
  CANCELLED: 'bg-clay-50 text-clay-700',
}

/** Sentence-case labels for operation statuses. */
export const operationStatusLabels: Record<OperationStatus, string> = {
  PLANNED: 'Planned',
  IN_PROGRESS: 'In progress',
  COMPLETED: 'Completed',
}

export const operationStatusClasses: Record<OperationStatus, string> = {
  PLANNED: 'bg-[#EDF2FB] text-[#1D4FA8]',
  IN_PROGRESS: 'bg-[#FBEDE4] text-[#9A4315]',
  COMPLETED: 'bg-[#E9F4EC] text-[#14714A]',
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

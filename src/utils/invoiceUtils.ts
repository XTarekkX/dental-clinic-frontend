import type { Invoice } from '../types/invoice.types'

/** A payment can be recorded while an invoice still has a balance due. */
export function canRecordPayment(invoice: Invoice) {
  return (
    invoice.balanceDue > 0 &&
    invoice.status !== 'CANCELLED' &&
    invoice.status !== 'PAID'
  )
}

/**
 * Unpaid invoice past its due date. Used for a visible "Overdue" cue so the
 * information is not conveyed by colour alone (guideline §2).
 */
export function isInvoiceOverdue(invoice: Invoice) {
  if (!invoice.dueDate) return false
  if (invoice.status === 'PAID' || invoice.status === 'CANCELLED') return false
  if (invoice.balanceDue <= 0) return false
  const due = new Date(`${invoice.dueDate}T23:59:59`)
  return due.getTime() < Date.now()
}

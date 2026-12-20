import { Banknote, Edit3, ReceiptText, Send, Trash2, XCircle } from 'lucide-react'
import { ActionMenu, type ActionMenuItem } from '../../components/common/ActionMenu'
import { invoiceStatusLabels } from '../../utils/status'
import { canRecordPayment } from '../../utils/invoiceUtils'
import type { Invoice } from '../../types/invoice.types'

interface InvoiceRowActionsProps {
  invoice: Invoice
  isMutating: boolean
  onView: () => void
  onEdit: () => void
  onPay: () => void
  onIssue: () => void
  onCancel: () => void
  onDelete: () => void
}

const iconButtonClass =
  'inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-50'

/**
 * Three direct actions (view, edit, record payment) plus an overflow menu for
 * the rest, so a row never exposes more than three buttons (guideline §3).
 * Destructive actions live inside the menu, separated by a divider.
 */
export function InvoiceRowActions({
  invoice,
  isMutating,
  onView,
  onEdit,
  onPay,
  onIssue,
  onCancel,
  onDelete,
}: InvoiceRowActionsProps) {
  const menuItems: ActionMenuItem[] = [
    {
      label: `Issue ${invoice.invoiceNumber}`,
      icon: Send,
      onClick: onIssue,
      disabled: invoice.status !== 'DRAFT' || isMutating,
      disabledReason:
        invoice.status !== 'DRAFT'
          ? `Only draft invoices can be issued — this one is ${invoiceStatusLabels[invoice.status].toLowerCase()}`
          : 'Another invoice action is still running',
    },
    {
      label: `Cancel ${invoice.invoiceNumber}`,
      icon: XCircle,
      onClick: onCancel,
      disabled:
        invoice.status === 'PAID' ||
        invoice.status === 'CANCELLED' ||
        isMutating,
      disabledReason:
        invoice.status === 'PAID' || invoice.status === 'CANCELLED'
          ? `${invoiceStatusLabels[invoice.status]} invoices can't be cancelled`
          : 'Another invoice action is still running',
    },
    {
      label: `Delete ${invoice.invoiceNumber}`,
      icon: Trash2,
      onClick: onDelete,
      danger: true,
      separator: true,
      disabled: invoice.status !== 'DRAFT',
      disabledReason: `Only draft invoices can be deleted — this one is ${invoiceStatusLabels[invoice.status].toLowerCase()}`,
    },
  ]

  const editReason =
    invoice.status !== 'DRAFT'
      ? `Only draft invoices can be edited — this one is ${invoiceStatusLabels[invoice.status].toLowerCase()}`
      : undefined
  const payReason = !canRecordPayment(invoice)
    ? invoice.balanceDue <= 0
      ? 'This invoice is fully paid'
      : `${invoiceStatusLabels[invoice.status]} invoices can't receive payments`
    : undefined

  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        aria-label={`View ${invoice.invoiceNumber}`}
        title={`View ${invoice.invoiceNumber}`}
        onClick={onView}
        className={iconButtonClass}
      >
        <ReceiptText className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label={`Edit ${invoice.invoiceNumber}`}
        title={editReason ?? `Edit ${invoice.invoiceNumber}`}
        onClick={onEdit}
        disabled={invoice.status !== 'DRAFT'}
        className={iconButtonClass}
      >
        <Edit3 className="h-4 w-4" aria-hidden="true" />
      </button>

      <button
        type="button"
        aria-label={`Record payment for ${invoice.invoiceNumber}`}
        title={payReason ?? `Record payment for ${invoice.invoiceNumber}`}
        onClick={onPay}
        disabled={!canRecordPayment(invoice)}
        className={iconButtonClass}
      >
        <Banknote className="h-4 w-4" aria-hidden="true" />
      </button>

      <ActionMenu
        items={menuItems}
        label={`More actions for ${invoice.invoiceNumber}`}
      />
    </div>
  )
}

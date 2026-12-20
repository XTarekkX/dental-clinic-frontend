import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { EmptyState } from '../../components/common/EmptyState'
import { invoiceStatusBadgeClass, invoiceStatusLabels } from '../../utils/status'
import {
  formatCurrency,
  formatDate,
  formatDateTime,
} from '../../utils/formatters'
import type { Invoice } from '../../types/invoice.types'

export function InvoiceStatusBadge({ status }: { status: Invoice['status'] }) {
  return <span className={invoiceStatusBadgeClass(status)}>{invoiceStatusLabels[status]}</span>
}

interface InvoiceDetailsProps {
  invoice: Invoice
  payments: Array<{
    id: number
    amount: number
    paymentMethod: string
    referenceNumber: string | null
    paidAt: string
    notes: string | null
  }>
  isLoadingPayments: boolean
}

export function InvoiceDetails({
  invoice,
  payments,
  isLoadingPayments,
}: InvoiceDetailsProps) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-4">
        <DetailStat label="Net" value={formatCurrency(invoice.netAmount)} />
        <DetailStat label="Paid" value={formatCurrency(invoice.amountPaid)} />
        <DetailStat label="Balance" value={formatCurrency(invoice.balanceDue)} />
        <div className="rounded-lg border border-slate-200 bg-white p-4">
          <p className="text-xs text-slate-500">Status</p>
          <div className="mt-2">
            <InvoiceStatusBadge status={invoice.status} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-medium text-slate-900">{invoice.invoiceNumber}</p>
          <p className="mt-1 text-slate-600">{invoice.patientFullName}</p>
        </div>
        <div>
          <p className="text-slate-600">Doctor: {invoice.doctorFullName}</p>
          <p className="mt-1 text-slate-600">
            Due: {formatDate(invoice.dueDate)}
          </p>
        </div>
        {invoice.notes && (
          <p className="sm:col-span-2 text-slate-600">{invoice.notes}</p>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium text-slate-900">Line items</h3>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="grid grid-cols-[1fr_80px_120px_120px] bg-slate-50 px-4 py-3 text-xs font-medium text-slate-500">
            <div>Description</div>
            <div>Qty</div>
            <div>Unit</div>
            <div>Total</div>
          </div>
          {invoice.items.map((item) => (
            <div
              key={item.id}
              className="grid grid-cols-[1fr_80px_120px_120px] border-t border-slate-100 px-4 py-3 text-sm text-slate-700"
            >
              <div className="truncate pr-3">{item.description}</div>
              <div>{item.quantity}</div>
              <div>{formatCurrency(item.unitPrice)}</div>
              <div className="font-medium text-slate-900">
                {formatCurrency(item.totalPrice)}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium text-slate-900">Payments</h3>
        {isLoadingPayments ? (
          <LoadingSpinner />
        ) : payments.length === 0 ? (
          <EmptyState
            title="No payments recorded"
            description="Payments recorded for this invoice will appear here."
          />
        ) : (
          <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {payments.map((payment) => (
              <div
                key={payment.id}
                className="grid grid-cols-1 gap-1 px-4 py-3 text-sm sm:grid-cols-[1fr_1fr_1fr]"
              >
                <div className="font-medium text-slate-900">
                  {formatCurrency(payment.amount)}
                </div>
                <div className="text-slate-600">{payment.paymentMethod}</div>
                <div className="text-slate-600">
                  {formatDateTime(payment.paidAt)}
                </div>
                {(payment.referenceNumber || payment.notes) && (
                  <div className="text-slate-500 sm:col-span-3">
                    {[payment.referenceNumber, payment.notes]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

function DetailStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 text-lg font-semibold text-slate-900">{value}</p>
    </div>
  )
}

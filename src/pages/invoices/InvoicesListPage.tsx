import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import {
  Banknote,
  Edit3,
  Plus,
  ReceiptText,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react'
import { useInvoices } from '../../hooks/useInvoices'
import { usePatients } from '../../hooks/usePatients'
import { useInvoiceDetail } from '../../hooks/useInvoiceDetail'
import { useInvoicePayments } from '../../hooks/useInvoicePayments'
import { useCreateInvoice } from '../../hooks/useCreateInvoice'
import { useUpdateInvoice } from '../../hooks/useUpdateInvoice'
import { useUpdateInvoiceStatus } from '../../hooks/useUpdateInvoiceStatus'
import { useDeleteInvoice } from '../../hooks/useDeleteInvoice'
import { useCreatePayment } from '../../hooks/useCreatePayment'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { Skeleton, SkeletonRows } from '../../components/common/Skeleton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { Modal } from '../../components/common/Modal'
import { ConfirmDialog } from '../../components/common/ConfirmDialog'
import { InvoiceForm } from '../../components/forms/InvoiceForm'
import { PaymentForm } from '../../components/forms/PaymentForm'
import { Pagination } from '../../components/common/Pagination'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'
import { parsePageParam, setPageParam } from '../../utils/urlParams'
import type {
  Invoice,
  InvoiceRequest,
  InvoiceStatus,
  PaymentRequest,
} from '../../types/invoice.types'

const PAGE_SIZE = 10
const STATUS_OPTIONS: Array<InvoiceStatus | ''> = [
  '',
  'DRAFT',
  'ISSUED',
  'PARTIALLY_PAID',
  'PAID',
  'CANCELLED',
]

const statusClassMap: Record<InvoiceStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-700',
  ISSUED: 'bg-blue-50 text-blue-700',
  PARTIALLY_PAID: 'bg-amber-50 text-amber-700',
  PAID: 'bg-emerald-50 text-emerald-700',
  CANCELLED: 'bg-red-50 text-red-700',
}

function InvoiceStatusBadge({ status }: { status: InvoiceStatus }) {
  return (
    <span
      className={[
        'inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium',
        statusClassMap[status],
      ].join(' ')}
    >
      {status.replace('_', ' ')}
    </span>
  )
}

function canRecordPayment(invoice: Invoice) {
  return (
    invoice.balanceDue > 0 &&
    invoice.status !== 'CANCELLED' &&
    invoice.status !== 'PAID'
  )
}

export function InvoicesListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const page = parsePageParam(searchParams.get('page'))
  const statusParam = searchParams.get('status')
  const status: InvoiceStatus | '' =
    statusParam && STATUS_OPTIONS.includes(statusParam as InvoiceStatus)
      ? (statusParam as InvoiceStatus)
      : ''
  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null)
  const [paymentInvoice, setPaymentInvoice] = useState<Invoice | null>(null)
  const [deleteInvoiceTarget, setDeleteInvoiceTarget] = useState<Invoice | null>(
    null,
  )
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<number | null>(null)

  const { data, isLoading, isError, error, isFetching, refetch } = useInvoices({
    page,
    size: PAGE_SIZE,
    status,
  })
  const { data: patientsData } = usePatients({
    page: 0,
    size: 100,
    search: '',
  })
  const selectedInvoiceQuery = useInvoiceDetail(selectedInvoiceId)
  const paymentsQuery = useInvoicePayments(selectedInvoiceId)

  const invoices = useMemo(() => data?.content ?? [], [data])
  const patients = useMemo(() => patientsData?.content ?? [], [patientsData])

  const createInvoiceMutation = useCreateInvoice({
    onSuccess: () => setIsCreateOpen(false),
  })
  const updateInvoiceMutation = useUpdateInvoice({
    onSuccess: () => setEditingInvoice(null),
  })
  const updateStatusMutation = useUpdateInvoiceStatus()
  const deleteInvoiceMutation = useDeleteInvoice({
    onSuccess: () => setDeleteInvoiceTarget(null),
  })
  const createPaymentMutation = useCreatePayment({
    invoiceId: paymentInvoice?.id ?? null,
    onSuccess: () => setPaymentInvoice(null),
  })

  const totalOpenBalance = invoices.reduce(
    (sum, invoice) => sum + invoice.balanceDue,
    0,
  )
  const totalPaid = invoices.reduce((sum, invoice) => sum + invoice.amountPaid, 0)

  const handleStatusChange = (nextStatus: InvoiceStatus | '') => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (nextStatus) next.set('status', nextStatus)
        else next.delete('status')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  const handlePageChange = (value: number) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      setPageParam(next, value)
      return next
    })
  }

  const handleCreateInvoice = (values: InvoiceRequest) => {
    createInvoiceMutation.mutate(values)
  }

  const handleUpdateInvoice = (values: InvoiceRequest) => {
    if (!editingInvoice) return
    updateInvoiceMutation.mutate({ id: editingInvoice.id, values })
  }

  const handleRecordPayment = (values: PaymentRequest) => {
    createPaymentMutation.mutate(values)
  }

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading invoices">
        <Skeleton className="h-9 w-64" />
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <SkeletonRows rows={6} />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-5">
        <ErrorState
          error={error}
          title="We couldn't load invoices"
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              Invoices
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Create treatment invoices, issue drafts, and record payments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            New invoice
          </button>
        </div>

        {/* Summary stats */}
        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Total invoices</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {data?.totalElements ?? 0}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Open balance</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatCurrency(totalOpenBalance)}
            </p>
          </div>

          <div className="rounded-lg border border-slate-200 bg-white p-5">
            <p className="text-sm text-slate-500">Paid on this page</p>
            <p className="mt-1 text-2xl font-semibold text-slate-900">
              {formatCurrency(totalPaid)}
            </p>
          </div>
        </section>

        {/* Invoice list */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option || 'ALL'}
                  type="button"
                  onClick={() => handleStatusChange(option)}
                  className={[
                    'rounded-md px-3 py-1.5 text-xs font-medium transition',
                    status === option
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {option ? option.replace('_', ' ') : 'All'}
                </button>
              ))}
            </div>

            {isFetching && !isLoading && (
              <p className="text-xs text-slate-500">Updating...</p>
            )}
          </div>

          {invoices.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No invoices found"
                description={
                  status
                    ? 'No invoices match the selected status.'
                    : 'There are no billing records to display yet.'
                }
                actionLabel={status ? 'Clear filter' : 'Create an invoice'}
                onAction={
                  status
                    ? () => handleStatusChange('')
                    : () => setIsCreateOpen(true)
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden lg:block">
                <div className="grid grid-cols-[1.1fr_1.5fr_1fr_1fr_1fr_1.2fr] border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500">
                  <div>Invoice</div>
                  <div>Patient</div>
                  <div>Status</div>
                  <div>Net</div>
                  <div>Balance</div>
                  <div>Actions</div>
                </div>

                <div className="divide-y divide-slate-100">
                  {invoices.map((invoice) => (
                    <div
                      key={invoice.id}
                      className="grid grid-cols-[1.1fr_1.5fr_1fr_1fr_1fr_1.2fr] items-center gap-4 px-5 py-4"
                    >
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceId(invoice.id)}
                        className="min-w-0 text-left"
                      >
                        <p className="truncate text-sm font-medium text-slate-900">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Due {formatDate(invoice.dueDate)}
                        </p>
                      </button>

                      <div className="min-w-0">
                        <p className="truncate text-sm text-slate-900">
                          {invoice.patientFullName}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-slate-500">
                          Dr. {invoice.doctorFullName}
                        </p>
                      </div>

                      <InvoiceStatusBadge status={invoice.status} />

                      <div className="text-sm text-slate-900">
                        {formatCurrency(invoice.netAmount)}
                      </div>

                      <div className="text-sm font-medium text-slate-900">
                        {formatCurrency(invoice.balanceDue)}
                      </div>

                      <InvoiceActions
                        invoice={invoice}
                        onView={() => setSelectedInvoiceId(invoice.id)}
                        onEdit={() => setEditingInvoice(invoice)}
                        onIssue={() =>
                          updateStatusMutation.mutate({
                            id: invoice.id,
                            status: 'ISSUED',
                          })
                        }
                        onCancel={() =>
                          updateStatusMutation.mutate({
                            id: invoice.id,
                            status: 'CANCELLED',
                          })
                        }
                        onDelete={() => setDeleteInvoiceTarget(invoice)}
                        onPay={() => setPaymentInvoice(invoice)}
                        isMutating={updateStatusMutation.isPending}
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Mobile list */}
              <div className="divide-y divide-slate-100 lg:hidden">
                {invoices.map((invoice) => (
                  <div key={invoice.id} className="space-y-3 px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => setSelectedInvoiceId(invoice.id)}
                        className="min-w-0 text-left"
                      >
                        <p className="text-sm font-medium text-slate-900">
                          {invoice.invoiceNumber}
                        </p>
                        <p className="mt-0.5 text-sm text-slate-700">
                          {invoice.patientFullName}
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Due {formatDate(invoice.dueDate)}
                        </p>
                      </button>
                      <InvoiceStatusBadge status={invoice.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Net</p>
                        <p className="mt-0.5 font-medium text-slate-900">
                          {formatCurrency(invoice.netAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Balance</p>
                        <p className="mt-0.5 font-medium text-slate-900">
                          {formatCurrency(invoice.balanceDue)}
                        </p>
                      </div>
                    </div>

                    <InvoiceActions
                      invoice={invoice}
                      onView={() => setSelectedInvoiceId(invoice.id)}
                      onEdit={() => setEditingInvoice(invoice)}
                      onIssue={() =>
                        updateStatusMutation.mutate({
                          id: invoice.id,
                          status: 'ISSUED',
                        })
                      }
                      onCancel={() =>
                        updateStatusMutation.mutate({
                          id: invoice.id,
                          status: 'CANCELLED',
                        })
                      }
                      onDelete={() => setDeleteInvoiceTarget(invoice)}
                      onPay={() => setPaymentInvoice(invoice)}
                      isMutating={updateStatusMutation.isPending}
                    />
                  </div>
                ))}
              </div>

              <Pagination
                page={data?.page ?? 0}
                totalPages={data?.totalPages ?? 0}
                totalElements={data?.totalElements ?? 0}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>

      <Modal
        isOpen={isCreateOpen}
        title="New invoice"
        onClose={() => {
          if (!createInvoiceMutation.isPending) setIsCreateOpen(false)
        }}
      >
        <InvoiceForm
          patients={patients}
          onSubmit={handleCreateInvoice}
          isSubmitting={createInvoiceMutation.isPending}
        />
      </Modal>

      <Modal
        isOpen={editingInvoice !== null}
        title="Edit invoice"
        onClose={() => {
          if (!updateInvoiceMutation.isPending) setEditingInvoice(null)
        }}
      >
        {editingInvoice && (
          <InvoiceForm
            patients={patients}
            invoice={editingInvoice}
            onSubmit={handleUpdateInvoice}
            isSubmitting={updateInvoiceMutation.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={paymentInvoice !== null}
        title="Record payment"
        onClose={() => {
          if (!createPaymentMutation.isPending) setPaymentInvoice(null)
        }}
      >
        {paymentInvoice && (
          <PaymentForm
            invoice={paymentInvoice}
            onSubmit={handleRecordPayment}
            isSubmitting={createPaymentMutation.isPending}
          />
        )}
      </Modal>

      <Modal
        isOpen={selectedInvoiceId !== null}
        title="Invoice details"
        onClose={() => setSelectedInvoiceId(null)}
      >
        <div className="p-5 sm:p-6">
          {selectedInvoiceQuery.isLoading ? (
            <LoadingSpinner />
          ) : selectedInvoiceQuery.data ? (
            <InvoiceDetails
              invoice={selectedInvoiceQuery.data}
              payments={paymentsQuery.data ?? []}
              isLoadingPayments={paymentsQuery.isLoading}
            />
          ) : (
            <EmptyState
              title="Invoice unavailable"
              description="The selected invoice could not be loaded."
            />
          )}
        </div>
      </Modal>

      <ConfirmDialog
        isOpen={deleteInvoiceTarget !== null}
        title="Delete invoice"
        description="This will permanently delete the draft invoice. The backend only allows deleting draft invoices."
        confirmLabel="Delete invoice"
        isConfirming={deleteInvoiceMutation.isPending}
        onClose={() => {
          if (!deleteInvoiceMutation.isPending) setDeleteInvoiceTarget(null)
        }}
        onConfirm={() => {
          if (deleteInvoiceTarget) {
            deleteInvoiceMutation.mutate(deleteInvoiceTarget.id)
          }
        }}
      />
    </>
  )
}

interface InvoiceActionsProps {
  invoice: Invoice
  onView: () => void
  onEdit: () => void
  onIssue: () => void
  onCancel: () => void
  onDelete: () => void
  onPay: () => void
  isMutating: boolean
}

function InvoiceActions({
  invoice,
  onView,
  onEdit,
  onIssue,
  onCancel,
  onDelete,
  onPay,
  isMutating,
}: InvoiceActionsProps) {
  const iconButtonClass =
    'inline-flex h-8 w-8 items-center justify-center rounded-md border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700 disabled:cursor-not-allowed disabled:opacity-40'

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      <button
        type="button"
        aria-label="View invoice"
        title="View invoice"
        onClick={onView}
        className={iconButtonClass}
      >
        <ReceiptText className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        aria-label="Edit invoice"
        title="Edit invoice"
        onClick={onEdit}
        disabled={invoice.status !== 'DRAFT'}
        className={iconButtonClass}
      >
        <Edit3 className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        aria-label="Issue invoice"
        title="Issue invoice"
        onClick={onIssue}
        disabled={invoice.status !== 'DRAFT' || isMutating}
        className={iconButtonClass}
      >
        <Send className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        aria-label="Record payment"
        title="Record payment"
        onClick={onPay}
        disabled={!canRecordPayment(invoice)}
        className={iconButtonClass}
      >
        <Banknote className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        aria-label="Cancel invoice"
        title="Cancel invoice"
        onClick={onCancel}
        disabled={invoice.status === 'PAID' || invoice.status === 'CANCELLED' || isMutating}
        className={iconButtonClass}
      >
        <XCircle className="h-3.5 w-3.5" />
      </button>

      <button
        type="button"
        aria-label="Delete invoice"
        title="Delete invoice"
        onClick={onDelete}
        disabled={invoice.status !== 'DRAFT'}
        className={iconButtonClass}
      >
        <Trash2 className="h-3.5 w-3.5" />
      </button>
    </div>
  )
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

function InvoiceDetails({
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
          <div className="mt-1.5">
            <InvoiceStatusBadge status={invoice.status} />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-2">
        <div>
          <p className="font-medium text-slate-900">{invoice.invoiceNumber}</p>
          <p className="mt-0.5 text-slate-600">{invoice.patientFullName}</p>
        </div>
        <div>
          <p className="text-slate-600">Doctor: {invoice.doctorFullName}</p>
          <p className="mt-0.5 text-slate-600">Due: {formatDate(invoice.dueDate)}</p>
        </div>
        {invoice.notes && (
          <p className="sm:col-span-2 text-slate-600">{invoice.notes}</p>
        )}
      </div>

      <div>
        <h3 className="mb-3 text-sm font-medium text-slate-900">Line items</h3>
        <div className="overflow-hidden rounded-lg border border-slate-200">
          <div className="grid grid-cols-[1fr_80px_120px_120px] bg-slate-50 px-4 py-2.5 text-xs font-medium text-slate-500">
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
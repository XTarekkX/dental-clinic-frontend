import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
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
import { InvoiceRowActions } from './InvoiceRowActions'
import {
  InvoiceDetails,
  InvoiceStatusBadge,
} from './InvoiceDetails'
import {
  formatCount,
  formatCurrency,
  formatDate,
} from '../../utils/formatters'
import { invoiceStatusLabel } from '../../utils/status'
import { isInvoiceOverdue } from '../../utils/invoiceUtils'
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

const GRID_COLUMNS =
  'grid grid-cols-[1.1fr_1.4fr_1fr_0.9fr_0.9fr_1.7fr] items-center gap-4'

const dueDateLabel = (invoice: Invoice): string | null => {
  if (!invoice.dueDate) return null
  return isInvoiceOverdue(invoice)
    ? `Overdue · due ${formatDate(invoice.dueDate)}`
    : `Due ${formatDate(invoice.dueDate)}`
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

  const handleIssue = (invoice: Invoice) => {
    updateStatusMutation.mutate({ id: invoice.id, status: 'ISSUED' })
  }

  const handleCancel = (invoice: Invoice) => {
    updateStatusMutation.mutate({ id: invoice.id, status: 'CANCELLED' })
  }

  const rowActions = (invoice: Invoice) => (
    <InvoiceRowActions
      invoice={invoice}
      isMutating={updateStatusMutation.isPending}
      onView={() => setSelectedInvoiceId(invoice.id)}
      onEdit={() => setEditingInvoice(invoice)}
      onPay={() => setPaymentInvoice(invoice)}
      onIssue={() => handleIssue(invoice)}
      onCancel={() => handleCancel(invoice)}
      onDelete={() => setDeleteInvoiceTarget(invoice)}
    />
  )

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
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New invoice
          </button>
        </div>

        <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <p className="text-sm text-slate-500">Total invoices</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
              {formatCount(data?.totalElements ?? 0)}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Open balance</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
              {formatCurrency(totalOpenBalance)}
            </p>
          </div>

          <div>
            <p className="text-sm text-slate-500">Paid</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
              {formatCurrency(totalPaid)}
            </p>
          </div>
        </section>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 sm:px-5 lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter invoices by status">
              {STATUS_OPTIONS.map((option) => (
                <button
                  key={option || 'ALL'}
                  type="button"
                  aria-pressed={status === option}
                  onClick={() => handleStatusChange(option)}
                  className={[
                    'rounded-lg px-3 py-2 text-xs font-medium transition',
                    status === option
                      ? 'bg-emerald-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200',
                  ].join(' ')}
                >
                  {invoiceStatusLabel(option)}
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
                <div
                  role="table"
                  aria-label="Invoices"
                  className="text-left"
                >
                  <div role="rowgroup">
                    <div role="row" className={`${GRID_COLUMNS} border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500`}>
                      <div role="columnheader">Invoice</div>
                      <div role="columnheader">Patient</div>
                      <div role="columnheader">Status</div>
                      <div role="columnheader" className="text-right">Net</div>
                      <div role="columnheader" className="text-right">Balance</div>
                      <div role="columnheader">Actions</div>
                    </div>
                  </div>

                  <div role="rowgroup" className="divide-y divide-slate-100">
                    {invoices.map((invoice) => (
                      <div
                        key={invoice.id}
                        role="row"
                        className={`${GRID_COLUMNS} px-5 py-4`}
                      >
                        <div role="cell">
                          <button
                            type="button"
                            onClick={() => setSelectedInvoiceId(invoice.id)}
                            className="min-w-0 text-left"
                          >
                            <p className="truncate text-sm font-medium text-slate-900">
                              {invoice.invoiceNumber}
                            </p>
                            {dueDateLabel(invoice) && (
                              <p
                                className={`mt-1 text-xs ${
                                  isInvoiceOverdue(invoice)
                                    ? 'font-medium text-red-600'
                                    : 'text-slate-500'
                                }`}
                              >
                                {dueDateLabel(invoice)}
                              </p>
                            )}
                          </button>
                        </div>

                        <div role="cell" className="min-w-0">
                          <p className="truncate text-sm text-slate-900">
                            {invoice.patientFullName}
                          </p>
                          <p className="mt-1 truncate text-xs text-slate-500">
                            Dr. {invoice.doctorFullName}
                          </p>
                        </div>

                        <div role="cell">
                          <InvoiceStatusBadge status={invoice.status} />
                        </div>

                        <div role="cell" className="text-right text-sm tabular-nums text-slate-900">
                          {formatCurrency(invoice.netAmount)}
                        </div>

                        <div role="cell" className="text-right text-sm font-medium tabular-nums text-slate-900">
                          {formatCurrency(invoice.balanceDue)}
                        </div>

                        <div role="cell" className="flex justify-end">
                          {rowActions(invoice)}
                        </div>
                      </div>
                    ))}
                  </div>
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
                        <p className="mt-1 text-sm text-slate-700">
                          {invoice.patientFullName}
                        </p>
                        {dueDateLabel(invoice) && (
                          <p
                            className={`mt-1 text-xs ${
                              isInvoiceOverdue(invoice)
                                ? 'font-medium text-red-600'
                                : 'text-slate-500'
                            }`}
                          >
                            {dueDateLabel(invoice)}
                          </p>
                        )}
                      </button>
                      <InvoiceStatusBadge status={invoice.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-4 rounded-lg bg-slate-50 p-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Net</p>
                        <p className="mt-1 font-medium text-slate-900">
                          {formatCurrency(invoice.netAmount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Balance</p>
                        <p className="mt-1 font-medium text-slate-900">
                          {formatCurrency(invoice.balanceDue)}
                        </p>
                      </div>
                    </div>

                    {rowActions(invoice)}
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

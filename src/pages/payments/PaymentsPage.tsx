import { useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { usePatients } from '../../hooks/usePatients'
import { usePatientPayments } from '../../hooks/usePatientPayments'
import { SkeletonRows } from '../../components/common/Skeleton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { formatCurrency, formatDateTime } from '../../utils/formatters'
import type { Payment } from '../../types/invoice.types'
import { labelClassName } from '../../utils/formStyles'
import {
  paymentMethodBadgeClass,
  paymentMethodLabels,
} from '../../utils/status'

export function PaymentsPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const patientParam = searchParams.get('patient')
  const parsedPatientId = Number(patientParam)
  const selectedPatientId =
    patientParam && Number.isInteger(parsedPatientId) && parsedPatientId > 0
      ? parsedPatientId
      : null

  const handlePatientChange = (value: number | null) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set('patient', String(value))
        else next.delete('patient')
        return next
      },
      { replace: true },
    )
  }

  const { data: patientsData, isLoading: isLoadingPatients } = usePatients({
    page: 0,
    size: 100,
    search: '',
  })
  const paymentsQuery = usePatientPayments(selectedPatientId)

  const patients = useMemo(() => patientsData?.content ?? [], [patientsData])
  const payments = useMemo(() => paymentsQuery.data ?? [], [paymentsQuery.data])
  const selectedPatient = patients.find(
    (patient) => patient.id === selectedPatientId,
  )

  const totalCollected = payments.reduce(
    (sum, payment) => sum + payment.amount,
    0,
  )
  const cashTotal = payments
    .filter((payment) => payment.paymentMethod === 'CASH')
    .reduce((sum, payment) => sum + payment.amount, 0)
  const cardTotal = payments
    .filter((payment) => payment.paymentMethod === 'CARD')
    .reduce((sum, payment) => sum + payment.amount, 0)

  return (
    <>
      <div className="space-y-6">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
            Payments
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review patient payment history and collection activity.
          </p>
        </div>

        {/* Patient filter */}
        <div>
          <label
            htmlFor="patientPaymentFilter"
            className={labelClassName}
          >
            Patient
          </label>
          <select
            id="patientPaymentFilter"
            value={selectedPatientId ?? ''}
            onChange={(event) =>
              handlePatientChange(
                event.target.value ? Number(event.target.value) : null,
              )
            }
            disabled={isLoadingPatients}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-900 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500 sm:max-w-md"
          >
            <option value="">
              {isLoadingPatients ? 'Loading patients' : 'Select a patient'}
            </option>
            {patients.map((patient) => (
              <option key={patient.id} value={patient.id}>
                {patient.firstName} {patient.lastName}
              </option>
            ))}
          </select>
        </div>

        {/* Summary stats — only once a patient is chosen, so the page never
            opens with three rows of $0.00 */}
        {selectedPatientId && (
          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <div>
              <p className="text-sm text-slate-500">Total collected</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(totalCollected)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Cash</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(cashTotal)}
              </p>
            </div>
            <div>
              <p className="text-sm text-slate-500">Card</p>
              <p className="mt-1 text-2xl font-semibold tabular-nums text-slate-900">
                {formatCurrency(cardTotal)}
              </p>
            </div>
          </section>
        )}

        {/* Payment history */}
        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <h2 className="text-base font-medium text-slate-900">
              {selectedPatient
                ? `${selectedPatient.firstName} ${selectedPatient.lastName}`
                : 'Payment history'}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {selectedPatientId
                ? `${payments.length} payment records`
                : 'Select a patient to view their payment history.'}
            </p>
          </div>

          {!selectedPatientId ? (
            <div className="p-5">
              <EmptyState
                title="Select a patient"
                description="Choose a patient above to load their payment records."
              />
            </div>
          ) : paymentsQuery.isLoading ? (
            <div role="status" aria-label="Loading payments">
              <SkeletonRows rows={5} />
            </div>
          ) : paymentsQuery.isError ? (
            <div className="p-5">
              <ErrorState
                error={paymentsQuery.error}
                title="We couldn't load payments"
                onRetry={() => void paymentsQuery.refetch()}
              />
            </div>
          ) : payments.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No payments found"
                description="This patient has no recorded payments yet."
                actionLabel="Choose another patient"
                onAction={() => handlePatientChange(null)}
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <div
                  role="table"
                  aria-label="Payment history"
                  className="text-left"
                >
                  <div role="rowgroup">
                    <div
                      role="row"
                      className="grid grid-cols-[1.1fr_1fr_1fr_1.2fr_1.4fr] items-center gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500"
                    >
                      <div role="columnheader">Invoice</div>
                      <div role="columnheader" className="text-right">Amount</div>
                      <div role="columnheader">Method</div>
                      <div role="columnheader">Paid at</div>
                      <div role="columnheader">Reference</div>
                    </div>
                  </div>

                  <div role="rowgroup" className="divide-y divide-slate-100">
                    {payments.map((payment) => (
                      <div
                        key={payment.id}
                        role="row"
                        className="grid grid-cols-[1.1fr_1fr_1fr_1.2fr_1.4fr] items-center gap-4 px-5 py-4"
                      >
                        <div role="cell">
                          <p className="text-sm font-medium text-slate-900">
                            {payment.invoiceNumber}
                          </p>
                          <p className="mt-1 text-xs text-slate-500">
                            Payment #{payment.id}
                          </p>
                        </div>
                        <div role="cell" className="text-right text-sm font-medium tabular-nums text-slate-900">
                          {formatCurrency(payment.amount)}
                        </div>
                        <div role="cell">
                          <PaymentMethodBadge method={payment.paymentMethod} />
                        </div>
                        <div role="cell" className="text-sm text-slate-700">
                          {formatDateTime(payment.paidAt)}
                        </div>
                        <div role="cell" className="min-w-0 text-sm text-slate-700">
                          <p className="truncate">
                            {payment.referenceNumber || '—'}
                          </p>
                          {payment.notes && (
                            <p className="mt-1 truncate text-xs text-slate-500">
                              {payment.notes}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile list */}
              <div className="divide-y divide-slate-100 md:hidden">
                {payments.map((payment) => (
                  <div key={payment.id} className="space-y-3 px-4 py-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-medium text-slate-900">
                          {payment.invoiceNumber}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {formatDateTime(payment.paidAt)}
                        </p>
                      </div>
                      <PaymentMethodBadge method={payment.paymentMethod} />
                    </div>

                    <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-sm">
                      <div>
                        <p className="text-xs text-slate-500">Amount</p>
                        <p className="mt-1 font-medium text-slate-900">
                          {formatCurrency(payment.amount)}
                        </p>
                      </div>
                      <div>
                        <p className="text-xs text-slate-500">Reference</p>
                        <p className="mt-1 break-all font-medium text-slate-900">
                          {payment.referenceNumber || '—'}
                        </p>
                      </div>
                    </div>

                    {payment.notes && (
                      <p className="text-sm text-slate-600">{payment.notes}</p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </section>
      </div>
    </>
  )
}

function PaymentMethodBadge({ method }: { method: Payment['paymentMethod'] }) {
  return (
    <span className={paymentMethodBadgeClass(method)}>
      {paymentMethodLabels[method]}
    </span>
  )
}
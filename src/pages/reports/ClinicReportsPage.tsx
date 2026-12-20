import { useMemo, useState } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useClinicFinancialReport } from '../../hooks/useClinicFinancialReport'
import { SkeletonCards, SkeletonPanels } from '../../components/common/Skeleton'
import { ErrorState } from '../../components/common/ErrorState'
import { DataFreshness } from '../../components/common/DataFreshness'
import { formatCurrency, formatDate, formatDateTime } from '../../utils/formatters'
import { EmptyState } from '../../components/common/EmptyState'
import { DateInput } from './ReportPanels'
import { CHART_AXIS_COLOR, CHART_GRID_COLOR } from '../../utils/chartColors'
import { paymentMethodLabels } from '../../utils/status'

const getMonthStart = () => {
  const date = new Date()
  return new Date(date.getFullYear(), date.getMonth(), 1)
    .toISOString()
    .slice(0, 10)
}

const getToday = () => new Date().toISOString().slice(0, 10)

export function ClinicReportsPage() {
  const [startDate, setStartDate] = useState(getMonthStart)
  const [endDate, setEndDate] = useState(getToday)

  const reportQuery = useClinicFinancialReport({ startDate, endDate })
  const report = reportQuery.data

  const financialSeries = useMemo(() => {
    if (!report) return []
    return [
      { name: 'Collected', value: report.totalCollected },
      { name: 'Expenses', value: report.totalExpenses },
      { name: 'Net profit', value: report.netProfit },
    ]
  }, [report])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
            Clinic reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Whole-clinic financials across all doctors.
          </p>
        </div>
        <DataFreshness
          updatedAt={reportQuery.dataUpdatedAt || null}
          onRefresh={() => void reportQuery.refetch()}
          isRefreshing={reportQuery.isFetching}
        />
      </div>

      {/* Date filters */}
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DateInput
            id="clinicReportStartDate"
            label="Start date"
            value={startDate}
            onChange={setStartDate}
          />
          <DateInput
            id="clinicReportEndDate"
            label="End date"
            value={endDate}
            onChange={setEndDate}
          />
        </div>
      </section>

      {reportQuery.isLoading ? (
        <div
          className="space-y-4"
          role="status"
          aria-label="Loading clinic reports"
        >
          <SkeletonCards count={3} />
          <SkeletonPanels />
        </div>
      ) : reportQuery.isError ? (
        <ErrorState
          error={reportQuery.error}
          title="We couldn't load clinic reports"
          onRetry={() => void reportQuery.refetch()}
        />
      ) : report ? (
        <>
          {/* Summary stats */}
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Collected</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatCurrency(report.totalCollected)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {report.payments.length} payments
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Expenses</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatCurrency(report.totalExpenses)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {report.expenses.length} records
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Net profit</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {formatCurrency(report.netProfit)}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Collected minus expenses
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-white p-5">
              <p className="text-sm text-slate-500">Appointments</p>
              <p className="mt-1 text-2xl font-semibold text-slate-900">
                {report.totalAppointments}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {formatDate(report.startDate)} to {formatDate(report.endDate)}
              </p>
            </div>
          </section>

          {/* Financial chart */}
          <section className="rounded-lg border border-slate-200 bg-white p-5">
            <div className="mb-4">
              <h2 className="text-base font-medium text-slate-900">
                Financial summary
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Whole-clinic totals for the selected date range.
              </p>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={financialSeries}>
                <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} vertical={false} />
                <XAxis
                    dataKey="name"
                    stroke={CHART_AXIS_COLOR}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                <YAxis
                    stroke={CHART_AXIS_COLOR}
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                <Area
                  type="monotone"
                  dataKey="value"
                  stroke="#059669"
                  fill="#d1fae5"
                />
              </AreaChart>
            </ResponsiveContainer>
          </section>

          {/* Payments and expenses */}
          <section className="grid grid-cols-1 gap-5 xl:grid-cols-2">
            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="mb-3">
                <h2 className="text-base font-medium text-slate-900">
                  Collected payments
                </h2>
              </div>
              <div className="max-h-[560px] overflow-y-auto">
                {report.payments.length === 0 ? (
                  <EmptyState
                    title="No payments in this range"
                    description="Widen the date range to see collected payments."
                    actionLabel="Reset dates"
                    onAction={() => {
                      setStartDate(getMonthStart())
                      setEndDate(getToday())
                    }}
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {report.payments.map((payment) => (
                      <div key={payment.id} className="py-3">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              {payment.doctorFullName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {payment.patientFullName} · {payment.invoiceNumber}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-slate-900">
                            {formatCurrency(payment.amount)}
                          </p>
                        </div>
                        <div className="mt-1 flex flex-wrap gap-x-3 text-xs text-slate-500">
                          <span>{paymentMethodLabels[payment.paymentMethod] ?? payment.paymentMethod}</span>
                          <span>{formatDateTime(payment.paidAt)}</span>
                          {payment.referenceNumber && (
                            <span className="break-all">{payment.referenceNumber}</span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>

            <section className="rounded-lg border border-slate-200 bg-white p-5">
              <div className="mb-3">
                <h2 className="text-base font-medium text-slate-900">
                  Expenses
                </h2>
              </div>
              <div className="max-h-[560px] overflow-y-auto">
                {report.expenses.length === 0 ? (
                  <EmptyState
                    title="No expenses in this range"
                    description="Widen the date range to see expense records."
                    actionLabel="Reset dates"
                    onAction={() => {
                      setStartDate(getMonthStart())
                      setEndDate(getToday())
                    }}
                  />
                ) : (
                  <div className="divide-y divide-slate-100">
                    {report.expenses.map((expense) => (
                      <div key={expense.id} className="py-3">
                        <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                          <div>
                            <p className="text-sm font-medium text-slate-900">
                              {expense.doctorFullName}
                            </p>
                            <p className="text-xs text-slate-500">
                              {expense.category} · {formatDate(expense.expenseDate)}
                            </p>
                          </div>
                          <p className="text-sm font-medium text-slate-900">
                            {formatCurrency(expense.amount)}
                          </p>
                        </div>
                        {expense.description && (
                          <p className="mt-1 text-xs text-slate-500">
                            {expense.description}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </section>
        </>
      ) : null}
    </div>
  )
}

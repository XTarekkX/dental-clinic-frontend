import { pageTitleClassName } from '../../utils/typeStyles'
import { useMemo, useState } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { useReports } from '../../hooks/useReports'
import { SkeletonCards, SkeletonPanels } from '../../components/common/Skeleton'
import { ErrorState } from '../../components/common/ErrorState'
import { DataFreshness } from '../../components/common/DataFreshness'
import { formatCurrency, formatDate, formatCount } from '../../utils/formatters'
import {
  ChartPanel,
  CompactMetric,
  DateInput,
  LegendList,
  MiniEmpty,
  ReportStat,
} from './ReportPanels'
import {
  CHART_ACCENT,
  CHART_AXIS_COLOR,
  CHART_GRID_COLOR,
  CHART_NEUTRAL,
  CHART_TICK_STYLE,
  INVOICE_STATUS_COLORS,
} from '../../utils/chartColors'
import { getMonthStart, getToday } from '../../utils/dates'

export function ReportsPage() {
  const [startDate, setStartDate] = useState(getMonthStart)
  const [endDate, setEndDate] = useState(getToday)

  const reportsQuery = useReports({ startDate, endDate })
  const reports = reportsQuery.data

  const financialSeries = useMemo(() => {
    if (!reports) return []
    return [
      { name: 'Invoiced', value: reports.financial.totalInvoiced },
      { name: 'Collected', value: reports.financial.totalCollected },
      { name: 'Expenses', value: reports.financial.totalExpenses },
      { name: 'Profit', value: reports.financial.netProfit },
    ]
  }, [reports])

  const invoiceStatusData = useMemo(() => {
    if (!reports) return []
    return [
      { name: 'Draft', value: reports.financial.draftInvoices },
      { name: 'Issued', value: reports.financial.issuedInvoices },
      { name: 'Partial', value: reports.financial.partiallyPaidInvoices },
      { name: 'Paid', value: reports.financial.paidInvoices },
      { name: 'Cancelled', value: reports.financial.cancelledInvoices },
    ].filter((item) => item.value > 0)
  }, [reports])

  const appointmentStatusData = useMemo(() => {
    if (!reports) return []
    return [
      { name: 'Open', value: reports.appointments.openAppointments },
      { name: 'Checked in', value: reports.appointments.checkedInAppointments },
      { name: 'In progress', value: reports.appointments.inProgressAppointments },
      { name: 'Completed', value: reports.appointments.completedAppointments },
      { name: 'Cancelled', value: reports.appointments.cancelledAppointments },
      { name: 'No show', value: reports.appointments.noShowAppointments },
    ]
  }, [reports])

  const operationStatusData = useMemo(() => {
    if (!reports) return []
    return [
      { name: 'Planned', value: reports.operations.plannedOperations },
      { name: 'In progress', value: reports.operations.inProgressOperations },
      { name: 'Completed', value: reports.operations.completedOperations },
    ]
  }, [reports])

  const operationTypeData = useMemo(() => {
    if (!reports) return []
    return Object.entries(reports.operations.byOperationType)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6)
  }, [reports])

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className={pageTitleClassName}>
            Reports
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Analyze finances, appointments, patients, and clinical operations.
          </p>
        </div>
        <DataFreshness
          updatedAt={reportsQuery.dataUpdatedAt || null}
          onRefresh={() => void reportsQuery.refetch()}
          isRefreshing={reportsQuery.isFetching}
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <DateInput
          id="reportStartDate"
          label="Start date"
          value={startDate}
          onChange={setStartDate}
        />
        <DateInput
          id="reportEndDate"
          label="End date"
          value={endDate}
          onChange={setEndDate}
        />
      </div>

      {reportsQuery.isLoading ? (
        <div className="space-y-4" role="status" aria-label="Loading reports">
          <SkeletonCards count={4} />
          <SkeletonPanels />
        </div>
      ) : reportsQuery.isError ? (
        <ErrorState
          error={reportsQuery.error}
          title="We couldn't load reports"
          onRetry={() => void reportsQuery.refetch()}
        />
      ) : reports ? (
        <>
          <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
            <ReportStat
              label="Collected"
              value={formatCurrency(reports.financial.totalCollected)}
              helper={`Invoiced ${formatCurrency(reports.financial.totalInvoiced)}`}
            />
            <ReportStat
              label="Net profit"
              value={formatCurrency(reports.financial.netProfit)}
              helper={`Expenses ${formatCurrency(reports.financial.totalExpenses)}`}
            />
            <ReportStat
              label="Appointments"
              value={formatCount(reports.appointments.totalAppointments)}
              helper={`${reports.appointments.completionRate}% completion`}
            />
            <ReportStat
              label="New patients"
              value={formatCount(reports.patients.newPatientsInPeriod)}
              helper={`${formatCount(reports.patients.totalActivePatients)} active total`}
            />
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.2fr_0.8fr]">
            <ChartPanel
              title="Financial summary"
              subtitle={`${formatDate(reports.financial.startDate)} to ${formatDate(reports.financial.endDate)}`}
            >
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={financialSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    formatter={(value) => formatCurrency(Number(value))}
                    cursor={{ fill: '#f8fafc' }}
                  />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {financialSeries.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === 'Collected'
                            ? CHART_ACCENT
                            : CHART_NEUTRAL[entry.name === 'Profit' ? 2 : 1]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel title="Invoice status" subtitle="Current period invoices">
              {invoiceStatusData.length === 0 ? (
                <MiniEmpty title="No invoice data" />
              ) : (
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={invoiceStatusData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={58}
                      outerRadius={92}
                      paddingAngle={3}
                    >
                      {invoiceStatusData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={
                            INVOICE_STATUS_COLORS[entry.name] ??
                            CHART_NEUTRAL[1]
                          }
                        />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              )}
              <LegendList
                data={invoiceStatusData}
                colorFor={(name) =>
                  INVOICE_STATUS_COLORS[name] ?? CHART_NEUTRAL[1]
                }
              />
            </ChartPanel>
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.4fr_1fr]">
            <ChartPanel title="Appointment status" subtitle="Scheduling activity">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={appointmentStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {appointmentStatusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === 'Completed'
                            ? CHART_ACCENT
                            : CHART_NEUTRAL[1]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>

            <ChartPanel title="Operation status" subtitle="Treatment workflow">
              <ResponsiveContainer width="100%" height={280}>
                <BarChart data={operationStatusData}>
                  <CartesianGrid strokeDasharray="3 3" stroke={CHART_GRID_COLOR} vertical={false} />
                  <XAxis
                    dataKey="name"
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    stroke={CHART_AXIS_COLOR}
                    tick={CHART_TICK_STYLE}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip cursor={{ fill: '#f8fafc' }} />
                  <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                    {operationStatusData.map((entry) => (
                      <Cell
                        key={entry.name}
                        fill={
                          entry.name === 'Completed'
                            ? CHART_ACCENT
                            : CHART_NEUTRAL[1]
                        }
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </ChartPanel>
          </section>

          <section className="grid grid-cols-1 gap-5 xl:grid-cols-[0.8fr_1.2fr]">
            <ChartPanel
              title="Patient growth"
              subtitle={`${formatDate(reports.patients.startDate)} to ${formatDate(reports.patients.endDate)}`}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <CompactMetric
                  label="New in period"
                  value={formatCount(reports.patients.newPatientsInPeriod)}
                />
                <CompactMetric
                  label="Active patients"
                  value={formatCount(reports.patients.totalActivePatients)}
                />
              </div>
              <p className="mt-4 text-sm text-slate-500">
                {formatCount(reports.patients.newPatientsInPeriod)} new of{' '}
                {formatCount(reports.patients.totalActivePatients)} active in
                this period
              </p>
            </ChartPanel>

            <ChartPanel title="Top operation types" subtitle="Most common treatments">
              {operationTypeData.length === 0 ? (
                <MiniEmpty title="No operation types" />
              ) : (
                <div className="space-y-3">
                  {operationTypeData.map((item) => (
                    <div key={item.name}>
                      <div className="mb-1 flex items-center justify-between gap-3 text-sm">
                        <span className="font-medium text-slate-700">
                          {item.name}
                        </span>
                        <span className="font-semibold tabular-nums text-slate-900">
                          {item.value}
                        </span>
                      </div>
                      <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                        <div
                          className="h-full rounded-full bg-brand-600"
                          style={{
                            width: `${Math.max(
                              8,
                              (item.value /
                                Math.max(...operationTypeData.map((d) => d.value))) *
                                100,
                            )}%`,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </ChartPanel>
          </section>

          <section className="grid grid-cols-1 gap-4 md:grid-cols-3">
            <ReportStat
              label="Outstanding"
              value={formatCurrency(reports.financial.totalOutstanding)}
              helper="Invoiced minus collected"
            />
            <ReportStat
              label="Operations"
              value={formatCount(reports.operations.totalOperations)}
              helper={`${reports.operations.completedOperations} completed`}
            />
            <ReportStat
              label="Cancelled invoices"
              value={formatCount(reports.financial.cancelledInvoices)}
              helper="Current period"
            />
          </section>
        </>
      ) : null}
    </div>
  )
}

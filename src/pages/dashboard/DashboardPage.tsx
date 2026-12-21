import { Link, useNavigate } from 'react-router-dom'
import { useDashboard } from '../../hooks/useDashboard'
import {
  formatCount,
  formatCurrency,
  formatDate,
  formatTime,
} from '../../utils/formatters'
import { StatusBadge } from '../../components/common/StatusBadge'
import { Skeleton, SkeletonCards, SkeletonPanels } from '../../components/common/Skeleton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { DataFreshness } from '../../components/common/DataFreshness'
import { statSurfaceClassName } from '../../utils/formStyles'
import { APP_ROUTES } from '../../utils/constants'

export function DashboardPage() {
  const navigate = useNavigate()
  const {
    data,
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
    dataUpdatedAt,
  } = useDashboard()

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading dashboard">
        <Skeleton className="h-8 w-56" />
        <SkeletonCards />
        <SkeletonPanels count={1} />
      </div>
    )
  }

  if (isError || !data) {
    return (
      <div className="p-5">
        <ErrorState
          error={error}
          title="We couldn't load the dashboard"
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  const statCards = [
    {
      title: "Today's appointments",
      value: data.todayTotal,
      hint: `${data.todayOpen} open`,
    },
    {
      title: 'Active patients',
      value: formatCount(data.totalActivePatients),
      hint: `${formatCount(data.totalAppointmentsAllTime)} all-time appointments`,
    },
    {
      title: "Today's revenue",
      value: formatCurrency(data.todayRevenue),
      hint: `${data.todayCompleted} completed today`,
    },
    {
      title: 'In progress',
      value: data.todayInProgress,
      hint: `${data.todayCheckedIn} checked in`,
    },
  ]

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900">Overview</h2>
        <DataFreshness
          updatedAt={dataUpdatedAt || null}
          onRefresh={() => void refetch()}
          isRefreshing={isFetching}
        />
      </div>

      {/* Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        {statCards.map((card) => (
          <article key={card.title} className={statSurfaceClassName}>
            <p className="text-sm text-slate-500">{card.title}</p>
            <p className="mt-2 text-2xl font-semibold tabular-nums text-slate-900">
              {card.value}
            </p>
            <p className="mt-1 text-xs text-slate-500">{card.hint}</p>
          </article>
        ))}
      </section>

      {/* Panels */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Upcoming appointments
            </h2>
            <Link
              to={APP_ROUTES.appointments}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data.upcomingAppointments.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No upcoming appointments"
                  description="There are no upcoming appointments to display right now."
                  actionLabel="Open calendar"
                  onAction={() => navigate(APP_ROUTES.appointments)}
                />
              </div>
            ) : (
              data.upcomingAppointments.map((appointment) => (
                <article
                  key={appointment.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium text-slate-900">
                      {appointment.patientFullName}
                    </h3>
                    <p className="truncate text-sm text-slate-500">
                      {appointment.reason}
                    </p>
                  </div>

                  <div className="flex items-center gap-4">
                    <div className="text-right tabular-nums">
                      <p className="text-sm text-slate-700">
                        {formatDate(appointment.scheduledAt)}
                      </p>
                      <p className="text-sm text-slate-500">
                        {formatTime(appointment.scheduledAt)}
                      </p>
                    </div>
                    <StatusBadge status={appointment.status} />
                  </div>
                </article>
              ))
            )}
          </div>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-semibold text-slate-900">
              Recent patients
            </h2>
            <Link
              to={APP_ROUTES.patients}
              className="text-sm font-medium text-emerald-600 hover:text-emerald-700"
            >
              View all
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {data.recentPatients.length === 0 ? (
              <div className="p-5">
                <EmptyState
                  title="No recent patients"
                  description="Recent patient registrations will appear here."
                  actionLabel="Open patients"
                  onAction={() => navigate(APP_ROUTES.patients)}
                />
              </div>
            ) : (
              data.recentPatients.map((patient) => (
                <article
                  key={patient.id}
                  className="px-5 py-4"
                >
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-medium text-slate-900">
                      {patient.firstName} {patient.lastName}
                    </h3>
                    <p className="truncate text-sm text-slate-500">
                      {patient.phone || patient.email || 'No contact info'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Added {formatDate(patient.createdAt)}
                    </p>
                  </div>
                </article>
              ))
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
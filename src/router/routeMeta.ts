import { useQuery } from '@tanstack/react-query'
import { useLocation } from 'react-router-dom'
import { getPatientById } from '../api/patients.api'
import { APP_ROUTES } from '../utils/constants'
import { formatFullName } from '../utils/formatters'
import { queryKeys } from '../utils/queryKeys'

interface RouteMeta {
  label: string
}

const ROUTE_META: Record<string, RouteMeta> = {
  [APP_ROUTES.login]: { label: 'Sign in' },
  [APP_ROUTES.dashboard]: { label: 'Dashboard' },
  [APP_ROUTES.patients]: { label: 'Patients' },
  [APP_ROUTES.patientDetail]: { label: 'Patient' },
  [APP_ROUTES.appointments]: { label: 'Calendar' },
  [APP_ROUTES.invoices]: { label: 'Invoices' },
  [APP_ROUTES.payments]: { label: 'Payments' },
  [APP_ROUTES.expenses]: { label: 'Expenses' },
  [APP_ROUTES.reports]: { label: 'Reports' },
  [APP_ROUTES.clinicReports]: { label: 'Clinic Reports' },
}

const titleCase = (value: string) =>
  value
    .replace(/-/g, ' ')
    .replace(/\b\w/g, (character) => character.toUpperCase())

export const getPatientIdFromPath = (pathname: string): number | null => {
  const match = pathname.match(/^\/patients\/(\d+)(?:\/.*)?$/)
  return match ? Number(match[1]) : null
}

export const getRouteMeta = (pathname: string): RouteMeta => {
  const exact = ROUTE_META[pathname]
  if (exact) return exact

  if (getPatientIdFromPath(pathname) !== null) {
    return ROUTE_META[APP_ROUTES.patientDetail]
  }

  const segments = pathname.split('/').filter(Boolean)
  if (segments.length > 1 && ROUTE_META[`/${segments[0]}`]) {
    return { label: titleCase(segments[1]) }
  }

  return { label: 'Page not found' }
}

/** Page title; resolves patient names from the cache. */
export const useRouteMeta = () => {
  const location = useLocation()
  const meta = getRouteMeta(location.pathname)
  const patientId = getPatientIdFromPath(location.pathname)

  // Same key as the detail page, so this reuses its cached data.
  const patientQuery = useQuery({
    queryKey: queryKeys.patients.detail(patientId ?? -1),
    queryFn: () => getPatientById(patientId as number),
    enabled: patientId !== null,
  })

  const label = patientQuery.data
    ? formatFullName(patientQuery.data.firstName, patientQuery.data.lastName)
    : meta.label

  return { title: label }
}

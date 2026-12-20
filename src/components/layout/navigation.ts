import {
  LayoutDashboard,
  Users,
  CalendarDays,
  FileText,
  CreditCard,
  Wallet,
  BarChart3,
} from 'lucide-react'
import type { ComponentType } from 'react'
import { APP_ROUTES } from '../../utils/constants'
import type { Role } from '../../types/auth.types'

export interface NavigationItem {
  label: string
  path: string
  icon: ComponentType<{ className?: string }>
  roles?: Role[]
}

export interface NavigationGroup {
  id: string
  /** Small title rendered above the group's items. */
  label: string
  items: NavigationItem[]
  /** Secondary / less-used groups start collapsed until opened or visited. */
  collapsedByDefault?: boolean
}

export const navigationGroups: NavigationGroup[] = [
  {
    id: 'main',
    label: 'Main',
    items: [
      {
        label: 'Dashboard',
        path: APP_ROUTES.dashboard,
        icon: LayoutDashboard,
      },
      {
        label: 'Patients',
        path: APP_ROUTES.patients,
        icon: Users,
      },
      {
        label: 'Calendar',
        path: APP_ROUTES.appointments,
        icon: CalendarDays,
      },
    ],
  },
  {
    id: 'finance',
    label: 'Finance',
    items: [
      {
        label: 'Invoices',
        path: APP_ROUTES.invoices,
        icon: FileText,
      },
      {
        label: 'Payments',
        path: APP_ROUTES.payments,
        icon: CreditCard,
      },
      {
        label: 'Expenses',
        path: APP_ROUTES.expenses,
        icon: Wallet,
      },
    ],
  },
  {
    id: 'insights',
    label: 'Insights',
    collapsedByDefault: true,
    items: [
      {
        label: 'Reports',
        path: APP_ROUTES.reports,
        icon: BarChart3,
      },
      {
        label: 'Clinic Reports',
        path: APP_ROUTES.clinicReports,
        icon: BarChart3,
        roles: ['ADMIN'],
      },
    ],
  },
]

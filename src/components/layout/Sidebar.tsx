import { useState } from 'react'
import { ChevronDown, LogOut, X, Stethoscope } from 'lucide-react'
import { NavLink, useLocation, useNavigate } from 'react-router-dom'
import toast from 'react-hot-toast'
import { logout } from '../../api/auth.api'
import { useAuthStore } from '../../store/authStore'
import { APP_ROUTES } from '../../utils/constants'
import { navigationGroups, type NavigationItem } from './navigation'
import { formatRoleLabel } from '../../utils/formatters'

interface SidebarProps {
  mobileOpen: boolean
  onCloseMobile: () => void
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const navigate = useNavigate()
  const user = useAuthStore((state) => state.user)
  const clearAuth = useAuthStore((state) => state.clearAuth)

  const fullName = user
    ? `Dr. ${user.firstName} ${user.lastName}`
    : 'Doctor'

  const location = useLocation()
  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})

  const visibleItems = (items: NavigationItem[]) =>
    items.filter((item) => {
      if (!item.roles) return true
      return user ? item.roles.includes(user.role) : false
    })

  const isItemActive = (item: NavigationItem) =>
    item.path === APP_ROUTES.dashboard
      ? location.pathname === APP_ROUTES.dashboard
      : location.pathname === item.path ||
        location.pathname.startsWith(`${item.path}/`)

  const isGroupExpanded = (group: (typeof navigationGroups)[number]) => {
    const override = collapsedGroups[group.id]
    if (override !== undefined) return override
    // Secondary groups open automatically when one of their items is active.
    return !group.collapsedByDefault || visibleItems(group.items).some(isItemActive)
  }

  const toggleGroup = (group: (typeof navigationGroups)[number]) =>
    setCollapsedGroups((prev) => {
      const current =
        prev[group.id] ??
        (!group.collapsedByDefault ||
          visibleItems(group.items).some(isItemActive))
      return { ...prev, [group.id]: !current }
    })

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // ignore logout API failure and clear local auth anyway
    } finally {
      clearAuth()
      toast.success('Logged out successfully')
      navigate(APP_ROUTES.login, { replace: true })
    }
  }

  return (
    <>
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close menu overlay"
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-slate-950/30 lg:hidden"
        />
      )}

      <aside
        className={[
          'fixed left-0 top-0 z-50 flex h-screen w-[290px] flex-col border-r border-slate-200 bg-white transition-transform duration-300 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-5">
          <div className="flex items-center gap-3">
            <Stethoscope className="h-5 w-5 text-emerald-600" />
            <div>
              <p className="text-base font-semibold text-slate-900">
                Tarek&apos;s Clinic
              </p>
              <p className="text-xs text-slate-500">
                Dental Management System
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            title="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-5">
          <nav className="space-y-4">
            {navigationGroups.map((group) => {
              const items = visibleItems(group.items)
              if (items.length === 0) return null

              const expanded = isGroupExpanded(group)
              const groupTitle = (
                <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                  {group.label}
                </span>
              )

              return (
                <div key={group.id}>
                  {group.collapsedByDefault ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group)}
                      aria-expanded={expanded}
                      aria-controls={`nav-group-${group.id}`}
                      className="flex w-full items-center justify-between rounded-md px-4 py-0 text-left transition hover:text-slate-600"
                    >
                      {groupTitle}
                      <ChevronDown
                        aria-hidden="true"
                        className={[
                          'h-3.5 w-3.5 text-slate-400 transition',
                          expanded ? 'rotate-0' : '-rotate-90',
                        ].join(' ')}
                      />
                    </button>
                  ) : (
                    <h2 className="px-4 py-0">{groupTitle}</h2>
                  )}

                  <div
                    id={`nav-group-${group.id}`}
                    className={expanded ? 'space-y-1' : 'hidden'}
                  >
                    {items.map((item) => {
                      const Icon = item.icon

                      return (
                        <NavLink
                          key={item.path}
                          to={item.path}
                          end={item.path === APP_ROUTES.dashboard}
                          onClick={onCloseMobile}
                          className={({ isActive }) =>
                            [
                              'group flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium transition',
                              isActive
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'text-slate-700 hover:bg-slate-50 hover:text-slate-900',
                            ].join(' ')
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                aria-hidden="true"
                                className={[
                                  'h-5 w-5 transition',
                                  isActive
                                    ? 'text-emerald-600'
                                    : 'text-slate-500 group-hover:text-slate-700',
                                ].join(' ')}
                              />
                              <span>{item.label}</span>
                            </>
                          )}
                        </NavLink>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </nav>
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-slate-900">{fullName}</p>
            <p className="text-xs text-slate-500">
              {formatRoleLabel(user?.role)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 hover:text-slate-900"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}
import { useState } from 'react'
import { ChevronDown, LogOut, X } from 'lucide-react'
import { NavLink, useNavigate } from 'react-router-dom'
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

  const [collapsedGroups, setCollapsedGroups] = useState<Record<string, boolean>>({})
  const visibleItems = (items: NavigationItem[]) =>
    items.filter((item) => {
      if (!item.roles) return true
      return user ? item.roles.includes(user.role) : false
    })

  const isGroupExpanded = (group: (typeof navigationGroups)[number]) =>
    collapsedGroups[group.id] ?? true

  const toggleGroup = (group: (typeof navigationGroups)[number]) =>
    setCollapsedGroups((prev) => ({
      ...prev,
      [group.id]: !(prev[group.id] ?? true),
    }))

  const handleLogout = async () => {
    try {
      await logout()
    } catch {
      // ignore logout API failure and clear local auth anyway
    } finally {
      clearAuth()
      toast.success('Signed out')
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
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        className={[
          'fixed left-0 top-0 z-50 flex h-screen w-[290px] flex-col border-r border-white/10 bg-brand-950 transition-transform duration-300 lg:translate-x-0',
          mobileOpen ? 'translate-x-0' : '-translate-x-full',
        ].join(' ')}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-5 py-5">
          <div className="flex items-center gap-3">
            {/* The mark sits on porcelain: it is teal, so it needs a light
                ground to read against the rail. */}
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1.5"
            >
              <img src="/mark.png" alt="" className="h-full w-auto" />
            </span>
            <div>
              <p className="text-base font-semibold text-white">
                Dr. Tarek Fahmy
              </p>
              <p className="text-xs text-brand-300">Dental Clinic</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close menu"
            title="Close menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-brand-200 transition hover:bg-white/10 hover:text-white lg:hidden"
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
                <span className="text-xs font-medium text-brand-300">
                  {group.label}
                </span>
              )

              return (
                <div key={group.id}>
                  {group.collapsible ? (
                    <button
                      type="button"
                      onClick={() => toggleGroup(group)}
                      aria-expanded={expanded}
                      aria-controls={`nav-group-${group.id}`}
                      aria-label={`${expanded ? 'Collapse' : 'Expand'} ${group.label}`}
                      title={`${expanded ? 'Collapse' : 'Expand'} ${group.label}`}
                      className="flex w-full items-center justify-between rounded-md px-4 pb-2 text-left transition hover:bg-white/[0.06]"
                    >
                      {groupTitle}
                      <ChevronDown
                        aria-hidden="true"
                        className={[
                          'h-3.5 w-3.5 text-brand-300 transition',
                          expanded ? 'rotate-0' : '-rotate-90',
                        ].join(' ')}
                      />
                    </button>
                  ) : (
                    <h2 className="px-4 pb-2">{groupTitle}</h2>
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
                              'group flex items-center gap-3 rounded-lg px-4 py-2 text-sm font-medium transition',
                              isActive
                                ? 'bg-white text-brand-900'
                                : 'text-brand-200 hover:bg-white/[0.06] hover:text-white',
                            ].join(' ')
                          }
                        >
                          {({ isActive }) => (
                            <>
                              <Icon
                                aria-hidden="true"
                                className={[
                                  'h-5 w-5 shrink-0 transition',
                                  isActive
                                    ? 'text-brand-700'
                                    : 'text-brand-300 group-hover:text-white',
                                ].join(' ')}
                              />
                              <span>{item.label}</span>
                              {isActive && (
                                /* The clinic's own geometry, marking where you are. */
                                <span
                                  aria-hidden="true"
                                  className="ml-auto h-2 w-2 rotate-45 bg-brand-600"
                                />
                              )}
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

        <div className="border-t border-white/10 p-4">
          <div className="mb-3">
            <p className="text-sm font-medium text-white">{fullName}</p>
            <p className="text-xs text-brand-300">
              {formatRoleLabel(user?.role)}
            </p>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-white/15 bg-transparent px-4 py-3 text-sm font-medium text-brand-100 transition hover:bg-white/10 hover:text-white"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>
    </>
  )
}

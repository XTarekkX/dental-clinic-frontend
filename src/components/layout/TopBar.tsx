import { Menu, Bell, Search } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'

interface TopBarProps {
  title: string
  onOpenMobileMenu: () => void
}

export function TopBar({ title, onOpenMobileMenu }: TopBarProps) {
  const user = useAuthStore((state) => state.user)

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open menu"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold text-slate-900 sm:text-xl">
              {title}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            aria-label="Search"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
          >
            <Search className="h-4 w-4" />
          </button>

          <button
            type="button"
            aria-label="Notifications"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-500 transition hover:bg-slate-50 hover:text-slate-700"
          >
            <Bell className="h-4 w-4" />
          </button>

          <div className="hidden items-center gap-2 border-l border-slate-200 pl-3 sm:flex">
            <div className="text-right">
              <p className="text-sm font-medium text-slate-900">
                Dr. {user?.firstName ?? 'Doctor'}
              </p>
              <p className="text-xs text-slate-500">{user?.role ?? 'DOCTOR'}</p>
            </div>
          </div>
        </div>
      </div>
    </header>
  )
}
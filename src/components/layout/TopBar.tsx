import { Menu } from 'lucide-react'

interface TopBarProps {
  title: string
  onOpenMobileMenu: () => void
}

/**
 * Sticky wayfinding bar: the page title as quiet context, so it stays put
 * while the display heading scrolls away. Identity and sign-out live in the
 * sidebar rail, so they are not repeated here.
 */
export function TopBar({ title, onOpenMobileMenu }: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white">
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          title="Open menu"
          className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-400 bg-white text-slate-700 transition hover:bg-slate-50 lg:hidden"
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="min-w-0 truncate text-sm font-medium text-slate-500">
          {title}
        </p>
      </div>
    </header>
  )
}

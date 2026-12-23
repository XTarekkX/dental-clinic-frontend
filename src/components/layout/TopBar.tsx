import { useEffect, useState } from 'react'
import { Menu } from 'lucide-react'
import { iconButtonClassName } from '../../utils/formStyles'

interface TopBarProps {
  title: string
  onOpenMobileMenu: () => void
}

/**
 * Sticky wayfinding bar: the page title as quiet context, so it stays put
 * while the display heading scrolls away. Identity and sign-out live in the
 * sidebar rail, so they are not repeated here.
 *
 * The bar is a translucent material — content blurs underneath it instead of
 * being cut off by an opaque strip. At rest it sits on a hairline; once
 * content actually scrolls under it, the hairline gives way to a scroll-edge
 * fade, so the divider only exists where it means something.
 */
export function TopBar({ title, onOpenMobileMenu }: TopBarProps) {
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 4)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={[
        'sticky top-0 z-30 bg-white/75 backdrop-blur-xl backdrop-saturate-150',
        'transition-[border-color] duration-base ease-fluid',
        scrolled ? 'border-b border-transparent' : 'border-b border-slate-200',
      ].join(' ')}
    >
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open menu"
          title="Open menu"
          className={`${iconButtonClassName} border-slate-300 text-slate-700 lg:hidden`}
        >
          <Menu className="h-5 w-5" aria-hidden="true" />
        </button>

        <p className="min-w-0 truncate text-sm font-medium text-slate-600">
          {title}
        </p>
      </div>

      {/* Scroll-edge effect: a soft mask where content meets the floating
          bar, instead of a permanent hard line. */}
      <div
        aria-hidden="true"
        className={[
          'pointer-events-none absolute inset-x-0 top-full h-5',
          'bg-gradient-to-b from-slate-50/90 to-transparent',
          'transition-opacity duration-base ease-fluid',
          scrolled ? 'opacity-100' : 'opacity-0',
        ].join(' ')}
      />
    </header>
  )
}

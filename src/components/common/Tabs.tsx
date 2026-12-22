import { useId, useRef, type KeyboardEvent } from 'react'

interface TabsProps<T extends string> {
  tabs: readonly T[]
  activeTab: T
  onChange: (tab: T) => void
  labels?: Partial<Record<T, string>>
  /** Accessible name for the tab list (guideline §6). */
  ariaLabel?: string
}

/**
 * ARIA tabs with roving tabindex: only the selected tab is in the tab order,
 * arrow keys / Home / End move between tabs.
 */
export function Tabs<T extends string>({
  tabs,
  activeTab,
  onChange,
  labels,
  ariaLabel = 'Sections',
}: TabsProps<T>) {
  const idPrefix = useId()
  const tabRefs = useRef<Partial<Record<T, HTMLButtonElement | null>>>({})

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const currentIndex = tabs.indexOf(activeTab)
    let nextIndex: number | null = null

    if (event.key === 'ArrowRight') {
      nextIndex = (currentIndex + 1) % tabs.length
    } else if (event.key === 'ArrowLeft') {
      nextIndex = (currentIndex - 1 + tabs.length) % tabs.length
    } else if (event.key === 'Home') {
      nextIndex = 0
    } else if (event.key === 'End') {
      nextIndex = tabs.length - 1
    }

    if (nextIndex === null) return
    event.preventDefault()
    const nextTab = tabs[nextIndex]
    onChange(nextTab)
    tabRefs.current[nextTab]?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      onKeyDown={handleKeyDown}
      className="flex gap-1 overflow-x-auto border-b border-slate-200 pb-0"
    >
      {tabs.map((tab) => {
        const isActive = tab === activeTab
        const label = labels?.[tab] ?? tab

        return (
          <button
            key={tab}
            ref={(element) => {
              tabRefs.current[tab] = element
            }}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${tab}`}
            aria-selected={isActive}
            tabIndex={isActive ? 0 : -1}
            onClick={() => onChange(tab)}
            className={[
              'whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium transition -mb-px focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-500',
              isActive
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-slate-500 hover:text-slate-700',
            ].join(' ')}
          >
            {label}
          </button>
        )
      })}
    </div>
  )
}

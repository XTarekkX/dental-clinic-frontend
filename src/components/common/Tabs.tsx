import { useId, useRef, type KeyboardEvent } from 'react'
import { motion } from 'motion/react'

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
              'relative whitespace-nowrap border-b-2 border-transparent px-4 py-3 text-sm font-medium transition-colors duration-fast ease-fluid -mb-px active:bg-slate-50',
              isActive ? 'text-brand-700' : 'text-slate-600 hover:text-slate-900',
            ].join(' ')}
          >
            {label}
            {/* The indicator slides to the tab you picked — it telegraphs
                where the change happened instead of only recolouring. */}
            {isActive && (
              <motion.span
                layoutId={`${idPrefix}-tab-indicator`}
                className="absolute inset-x-0 bottom-0 h-0.5 bg-brand-600"
                transition={{ type: 'spring', bounce: 0, duration: 0.3 }}
              />
            )}
          </button>
        )
      })}
    </div>
  )
}

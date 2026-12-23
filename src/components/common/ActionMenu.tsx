import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
} from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { MoreHorizontal, type LucideIcon } from 'lucide-react'
import { iconButtonClassName } from '../../utils/formStyles'

export interface ActionMenuItem {
  label: string
  icon: LucideIcon
  onClick: () => void
  disabled?: boolean
  /** Why the action is unavailable — shown as the tooltip on disabled items. */
  disabledReason?: string
  /** Renders the item in danger colour (always placed last, below a divider). */
  danger?: boolean
  /** Draw a separator above this item. */
  separator?: boolean
}

interface ActionMenuProps {
  items: ActionMenuItem[]
  /** Accessible name of the trigger button. Defaults to "More actions". */
  label?: string
  /** Extra classes for the trigger button (row action sizing). */
  triggerClassName?: string
  /** Called after an item is chosen, e.g. to close the parent modal. */
  onAction?: () => void
}

const PANEL_MIN_WIDTH = 208

/**
 * Accessible overflow menu (guideline §3: no more than three direct row
 * actions; everything else lives behind a "More actions" menu).
 *
 * Trigger is a labelled icon button. The panel is portalled to document.body
 * with fixed positioning so ancestor `overflow-hidden` containers cannot clip
 * it. Supports Escape, outside click, and arrow-key navigation.
 */
export function ActionMenu({
  items,
  label = 'More actions',
  triggerClassName,
  onAction,
}: ActionMenuProps) {
  const [open, setOpen] = useState(false)
  const [position, setPosition] = useState<{ left: number; top: number; width: number; above: boolean } | null>(null)
  const triggerRef = useRef<HTMLButtonElement>(null)
  const panelRef = useRef<HTMLDivElement>(null)
  const [activeIndex, setActiveIndex] = useState(0)
  const reduceMotion = useReducedMotion()

  const enabledIndexes = items
    .map((item, index) => (item.disabled ? -1 : index))
    .filter((index) => index >= 0)
  const pendingFocusIndexRef = useRef<number | null>(null)

  const openMenu = useCallback(() => {
    const first =
      items.findIndex((item) => !item.disabled) >= 0
        ? items.findIndex((item) => !item.disabled)
        : 0
    pendingFocusIndexRef.current = first
    setActiveIndex(first)
    setOpen(true)
  }, [items])

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current
    if (!trigger) return
    const rect = trigger.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const panelHeight = panelRef.current?.offsetHeight ?? 240
    const above = spaceBelow < panelHeight + 16 && rect.top > spaceBelow

    setPosition({
      left: rect.right - PANEL_MIN_WIDTH,
      top: above ? rect.top - panelHeight - 6 : rect.bottom + 6,
      width: Math.max(rect.right - rect.left, PANEL_MIN_WIDTH),
      above,
    })
  }, [])

  useLayoutEffect(() => {
    if (open) updatePosition()
  }, [open, updatePosition])

  useEffect(() => {
    if (!open) return

    const handlePointerDown = (event: MouseEvent) => {
      const target = event.target as Node
      if (
        !panelRef.current?.contains(target) &&
        !triggerRef.current?.contains(target)
      ) {
        setOpen(false)
      }
    }
    const handleScroll = () => setOpen(false)
    const handleResize = () => setOpen(false)

    document.addEventListener('mousedown', handlePointerDown)
    window.addEventListener('scroll', handleScroll, true)
    window.addEventListener('resize', handleResize)
    return () => {
      document.removeEventListener('mousedown', handlePointerDown)
      window.removeEventListener('scroll', handleScroll, true)
      window.removeEventListener('resize', handleResize)
    }
  }, [open])

  useEffect(() => {
    if (!open) return
    const index = pendingFocusIndexRef.current
    pendingFocusIndexRef.current = null
    // Focus the item after paint so it is scrollable and announced.
    const id = window.setTimeout(() => {
      panelRef.current
        ?.querySelector<HTMLElement>(`[data-menu-index="${index}"]`)
        ?.focus()
    }, 0)
    return () => window.clearTimeout(id)
  }, [open])

  const close = (returnFocus = true) => {
    setOpen(false)
    if (returnFocus) triggerRef.current?.focus()
  }

  const activate = (item: ActionMenuItem) => {
    if (item.disabled) return
    close(false)
    item.onClick()
    onAction?.()
  }

  const handlePanelKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      event.preventDefault()
      close()
      return
    }
    if (event.key === 'Tab') {
      close(false)
      return
    }
    if (enabledIndexes.length === 0) return

    const currentPosition = enabledIndexes.indexOf(activeIndex)
    let nextPosition: number | null = null

    if (event.key === 'ArrowDown') {
      nextPosition = (currentPosition + 1) % enabledIndexes.length
    } else if (event.key === 'ArrowUp') {
      nextPosition =
        (currentPosition - 1 + enabledIndexes.length) % enabledIndexes.length
    } else if (event.key === 'Home') {
      nextPosition = 0
    } else if (event.key === 'End') {
      nextPosition = enabledIndexes.length - 1
    }

    if (nextPosition !== null) {
      event.preventDefault()
      const nextIndex = enabledIndexes[nextPosition]
      setActiveIndex(nextIndex)
      panelRef.current
        ?.querySelector<HTMLElement>(`[data-menu-index="${nextIndex}"]`)
        ?.focus()
    }
  }

  const handleTriggerKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'Enter' || event.key === ' ') {
      if (!open) {
        event.preventDefault()
        openMenu()
      }
    }
  }

  const defaultTriggerClassName = iconButtonClassName

  return (
    <div className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={label}
        title={label}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={handleTriggerKeyDown}
        className={triggerClassName ?? defaultTriggerClassName}
      >
        <MoreHorizontal className="h-4 w-4" />
      </button>

      {position &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                role="menu"
                aria-label={label}
                tabIndex={-1}
                onKeyDown={handlePanelKeyDown}
                style={{
                  position: 'fixed',
                  left: Math.max(8, Math.min(position.left, window.innerWidth - PANEL_MIN_WIDTH - 8)),
                  top: position.top,
                  minWidth: PANEL_MIN_WIDTH,
                  zIndex: 130,
                  /* Scale from the trigger, not the panel's own center, so the
                     menu reads as growing out of the button that opened it. */
                  transformOrigin: position.above ? 'right bottom' : 'right top',
                }}
                initial={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.97, y: position.above ? 4 : -4 }
                }
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={
                  reduceMotion
                    ? { opacity: 0 }
                    : { opacity: 0, scale: 0.97, y: position.above ? 4 : -4 }
                }
                transition={
                  reduceMotion
                    ? { duration: 0.12 }
                    : { type: 'spring', bounce: 0, duration: 0.2 }
                }
                className="overflow-hidden rounded-lg border border-slate-200 bg-white py-1 shadow-lift"
              >
                {items.map((item, index) => (
                  <div key={item.label}>
                    {item.separator && (
                      <div className="my-1 border-t border-slate-100" role="separator" />
                    )}
                    <button
                      type="button"
                      role="menuitem"
                      data-menu-index={index}
                      tabIndex={-1}
                      disabled={item.disabled}
                      title={item.disabled ? item.disabledReason ?? item.label : item.label}
                      onClick={() => activate(item)}
                      onMouseEnter={() => !item.disabled && setActiveIndex(index)}
                      className={[
                        'flex w-full items-center gap-3 px-4 py-3 text-left text-sm transition-colors duration-fast ease-fluid active:bg-slate-100',
                        item.disabled
                          ? 'cursor-not-allowed text-slate-600'
                          : item.danger
                            ? 'text-clay-600 hover:bg-clay-50 active:bg-clay-100'
                            : 'text-slate-700 hover:bg-slate-50',
                        activeIndex === index && !item.disabled
                          ? item.danger
                            ? 'bg-clay-50'
                            : 'bg-slate-50'
                          : '',
                      ].join(' ')}
                    >
                      <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1">{item.label}</span>
                    </button>
                  </div>
                ))}
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}
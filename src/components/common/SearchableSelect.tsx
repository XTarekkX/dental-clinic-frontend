import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent, ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { ChevronDown } from 'lucide-react'
import { filterRanked } from '../../utils/optionSearch'
import { labelClassName } from '../../utils/formStyles'

const PANEL_MAX_HEIGHT = 268
const MIN_PANEL_HEIGHT = 160

const defaultInputClassName =
  'w-full rounded-lg border border-slate-400 bg-white pl-3 pr-10 py-3 text-sm text-slate-900 placeholder:text-slate-600 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20'

export interface SearchableSelectProps<T> {
  options: readonly T[]
  value: T | null
  onChange: (value: T) => void
  getOptionLabel: (option: T) => string
  /** Identity check for the selected option. Defaults to Object.is. */
  isOptionEqual?: (a: T, b: T) => boolean
  id?: string
  label?: ReactNode
  placeholder?: string
  errorMessage?: string
  disabled?: boolean
  inputClassName?: string
  emptyMessage?: string
  /** Accessible name for fields that have no visible label. */
  ariaLabel?: string
  onBlur?: () => void
}

/**
 * Searchable single-select (combobox) with a portalled popup.
 *
 * The popup is portalled to document.body with fixed positioning because the
 * modals it is used inside are `overflow-hidden`, which would clip a regular
 * absolutely positioned dropdown.
 */
export function SearchableSelect<T>({
  options,
  value,
  onChange,
  getOptionLabel,
  isOptionEqual = Object.is,
  id,
  label,
  placeholder = 'Type to search...',
  errorMessage,
  disabled = false,
  inputClassName = defaultInputClassName,
  emptyMessage = 'No matching option.',
  ariaLabel,
  onBlur,
}: SearchableSelectProps<T>) {
  const reactId = useId()
  const panelId = `${reactId}-listbox`
  const containerRef = useRef<HTMLDivElement | null>(null)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const panelRef = useRef<HTMLDivElement | null>(null)

  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [activeIndex, setActiveIndex] = useState(0)
  const [position, setPosition] = useState<{
    left: number
    top?: number
    bottom?: number
    width: number
    listMaxHeight: number
    above: boolean
  } | null>(null)
  const reduceMotion = useReducedMotion()

  const filtered = useMemo(
    () => filterRanked(options, query, getOptionLabel),
    [options, query, getOptionLabel],
  )

  const selectedIndex = useMemo(() => {
    if (value === null) return -1
    return options.findIndex((option) => isOptionEqual(option, value))
  }, [options, value, isOptionEqual])

  const updatePosition = useCallback(() => {
    const element = inputRef.current
    if (!element) return

    const rect = element.getBoundingClientRect()
    const spaceBelow = window.innerHeight - rect.bottom
    const above = spaceBelow < PANEL_MAX_HEIGHT + 16 && rect.top > spaceBelow

    setPosition({
      left: rect.left,
      // When the list flips above the field, anchor it by its bottom edge —
      // no transform trick, so the panel's transform stays free for motion.
      top: above ? undefined : rect.bottom + 6,
      bottom: above ? window.innerHeight - (rect.top - 6) : undefined,
      width: rect.width,
      listMaxHeight: above
        ? Math.max(MIN_PANEL_HEIGHT, Math.min(PANEL_MAX_HEIGHT, rect.top - 20))
        : Math.max(
            MIN_PANEL_HEIGHT,
            Math.min(PANEL_MAX_HEIGHT, spaceBelow - 20),
          ),
      above,
    })
  }, [])

  const openList = useCallback(() => {
    if (disabled || open) return
    setQuery('')
    setActiveIndex(
      selectedIndex >= 0 ? selectedIndex : Math.min(0, options.length - 1),
    )
    setOpen(true)
    updatePosition()
  }, [disabled, open, options.length, selectedIndex, updatePosition])

  const closeList = useCallback(() => {
    if (!open) return
    setOpen(false)
    setQuery('')
    setActiveIndex(0)
  }, [open])

  // Keep the popup anchored to the field while the modal/page scrolls or resizes.
  useEffect(() => {
    if (!open) return

    const reposition = () => updatePosition()
    window.addEventListener('scroll', reposition, true)
    window.addEventListener('resize', reposition)
    return () => {
      window.removeEventListener('scroll', reposition, true)
      window.removeEventListener('resize', reposition)
    }
  }, [open, updatePosition])

  // Close when clicking outside the field and the popup.
  useEffect(() => {
    if (!open) return
    const handlePointerDown = (event: globalThis.PointerEvent) => {
      const target = event.target as Node
      if (
        containerRef.current?.contains(target) ||
        panelRef.current?.contains(target)
      ) {
        return
      }
      closeList()
    }

    document.addEventListener('pointerdown', handlePointerDown)
    return () => document.removeEventListener('pointerdown', handlePointerDown)
  }, [open, closeList])

  // The active index can point past a shortened result list; clamp it where it
  // is consumed instead of resetting state in an effect.
  const activeIndexClamped = Math.min(
    activeIndex,
    Math.max(0, filtered.length - 1),
  )

  // Keep the highlighted option inside the scrollable area.
  useEffect(() => {
    if (!open) return
    const active = panelRef.current?.querySelector(
      `[data-active-index="${activeIndexClamped}"]`,
    )
    active?.scrollIntoView({ block: 'nearest' })
  }, [open, activeIndexClamped])

  const selectOption = (option: T) => {
    onChange(option)
    closeList()
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault()
        if (!open) {
          openList()
          return
        }
        setActiveIndex((current) =>
          Math.min(current + 1, filtered.length - 1),
        )
        return
      case 'ArrowUp':
        event.preventDefault()
        if (!open) return
        setActiveIndex((current) => Math.max(current - 1, 0))
        return
      case 'Home':
        if (!open) return
        event.preventDefault()
        setActiveIndex(0)
        return
      case 'End':
        if (!open) return
        event.preventDefault()
        setActiveIndex(Math.max(0, filtered.length - 1))
        return
      case 'Enter': {
        if (!open) return
        event.preventDefault()
        const option = filtered[activeIndexClamped]
        if (option !== undefined) selectOption(option)
        return
      }
      case 'Escape':
        if (!open) return
        event.preventDefault()
        event.stopPropagation()
        closeList()
        return
      case 'Tab':
        closeList()
        return
      default:
    }
  }

  const displayValue =
    open || value === null ? query : getOptionLabel(value)

  return (
    <div ref={containerRef} className="relative">
      {label !== undefined && (
        <label
          htmlFor={id}
          className={labelClassName}
        >
          {label}
        </label>
      )}

      <div className="relative">
        <input
          ref={inputRef}
          id={id}
          type="text"
          role="combobox"
          aria-label={ariaLabel}
          autoComplete="off"
          spellCheck={false}
          disabled={disabled}
          value={displayValue}
          placeholder={open && query !== '' ? '' : placeholder}
          aria-expanded={open}
          aria-controls={panelId}
          aria-autocomplete="list"
          aria-haspopup="listbox"
          aria-invalid={errorMessage ? true : undefined}
          aria-activedescendant={
            open && filtered.length > 0
              ? `${panelId}-option-${activeIndexClamped}`
              : undefined
          }
          className={`${inputClassName}${
            errorMessage ? ' border-clay-300 focus:border-clay-400 focus:ring-clay-50' : ''
          }`}
          onFocus={() => openList()}
          onClick={() => openList()}
          onChange={(event) => {
            setQuery(event.target.value)
            setActiveIndex(0)
            if (!open) openList()
          }}
          onKeyDown={handleKeyDown}
          onBlur={() => {
            closeList()
            onBlur?.()
          }}
        />
        <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
      </div>

      {errorMessage && (
        <p className="mt-2 text-xs text-clay-600">{errorMessage}</p>
      )}

      {position &&
        !disabled &&
        createPortal(
          <AnimatePresence>
            {open && (
              <motion.div
                ref={panelRef}
                className="overflow-hidden rounded-lg border border-slate-200 bg-white shadow-lift"
                style={{
                  position: 'fixed',
                  left: position.left,
                  top: position.top,
                  bottom: position.bottom,
                  width: Math.max(position.width, 240),
                  zIndex: 130,
                  transformOrigin: position.above ? 'bottom left' : 'top left',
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
              >
                <ul
                  id={panelId}
                  role="listbox"
                  aria-label={
                    typeof label === 'string' ? label : 'Searchable select'
                  }
                  className="overflow-y-auto py-1"
                  style={{ maxHeight: position.listMaxHeight }}
                >
                  {filtered.length === 0 ? (
                    <li className="px-4 py-3 text-sm text-slate-600" role="presentation">
                      {emptyMessage}
                    </li>
                  ) : (
                    filtered.map((option, index) => {
                      const active = index === activeIndexClamped
                      const selected =
                        value !== null && isOptionEqual(option, value)
                      return (
                        <li
                          key={`${index}-${getOptionLabel(option)}`}
                          id={`${panelId}-option-${index}`}
                          data-active-index={index}
                          role="option"
                          aria-selected={selected}
                          className={`flex min-h-[40px] cursor-pointer items-center px-4 py-2 text-sm transition-colors duration-fast ease-fluid active:bg-slate-200 ${
                            active
                              ? 'bg-slate-100 text-slate-900'
                              : 'text-slate-700'
                          }`}
                          onMouseDown={(event) => event.preventDefault()}
                          onMouseEnter={() => setActiveIndex(index)}
                          onClick={() => selectOption(option)}
                        >
                          <span className="flex items-center justify-between gap-3">
                            <span className="break-words">
                              {getOptionLabel(option)}
                            </span>
                            {selected && (
                              <span className="shrink-0 text-xs font-semibold text-brand-600">
                                Selected
                              </span>
                            )}
                          </span>
                        </li>
                      )
                    })
                  )}
                </ul>
                <div className="border-t border-slate-200 bg-slate-50 px-4 py-2 text-xs text-slate-600">
                  {filtered.length === options.length
                    ? `${options.length} options`
                    : `${filtered.length} of ${options.length} options`}
                </div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body,
        )}
    </div>
  )
}

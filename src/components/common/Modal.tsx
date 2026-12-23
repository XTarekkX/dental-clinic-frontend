import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { X } from 'lucide-react'
import {
  dangerButtonClassName,
  iconBareButtonClassName,
  secondaryButtonClassName,
} from '../../utils/formStyles'

interface ModalProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: ReactNode
  /** Warn before discarding unsaved form edits. */
  isDirty?: boolean
  /** True while a mutation is running: blocks overlay/close/Escape so a
   *  pending save can never be dismissed out from under the user. */
  isBusy?: boolean
  variant?: 'dialog' | 'alertdialog'
  descriptionId?: string
}

const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ')

type FieldSnapshot = { value: string; checked: boolean }

export function Modal({
  isOpen,
  title,
  onClose,
  children,
  isDirty = false,
  isBusy = false,
  variant = 'dialog',
  descriptionId,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const discardPanelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const discardTitleId = useId()
  const discardDescriptionId = useId()
  const onCloseRef = useRef(onClose)
  const isDirtyRef = useRef(isDirty)
  const isBusyRef = useRef(isBusy)
  const [isDiscardConfirmOpen, setIsDiscardConfirmOpen] = useState(false)
  const isDiscardConfirmOpenRef = useRef(false)
  const initialFieldsRef = useRef<Map<Element, FieldSnapshot>>(new Map())
  const reduceMotion = useReducedMotion()

  useEffect(() => {
    onCloseRef.current = onClose
    isDirtyRef.current = isDirty
    isBusyRef.current = isBusy
  }, [onClose, isDirty, isBusy])

  useEffect(() => {
    isDiscardConfirmOpenRef.current = isDiscardConfirmOpen
    if (isDiscardConfirmOpen) {
      discardPanelRef.current
        ?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
        ?.focus()
    }
  }, [isDiscardConfirmOpen])

  const requestClose = useCallback(() => {
    if (isDiscardConfirmOpenRef.current) return
    if (isBusyRef.current) return

    const changed = Array.from(initialFieldsRef.current).some(
      ([element, initial]) => {
        const field = element as HTMLInputElement
        return (
          element.isConnected &&
          (field.value !== initial.value ||
            Boolean(field.checked) !== initial.checked)
        )
      },
    )

    if (isDirtyRef.current || changed) {
      // Native dialogs are inconsistent across browsers; confirm in-modal
      // instead so the choice matches the rest of the UI (guideline §5).
      setIsDiscardConfirmOpen(true)
      return
    }
    onCloseRef.current()
  }, [])

  const cancelDiscard = useCallback(() => {
    setIsDiscardConfirmOpen(false)
  }, [])

  const confirmDiscard = useCallback(() => {
    setIsDiscardConfirmOpen(false)
    onCloseRef.current()
  }, [])

  useEffect(() => {
    if (!isOpen) return

    const previousFocus = document.activeElement as HTMLElement | null
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const panel = panelRef.current
    initialFieldsRef.current = new Map(
      Array.from(
        panel?.querySelectorAll<HTMLInputElement>(
          'input, textarea, select',
        ) ?? [],
      ).map((element) => [
        element,
        { value: element.value, checked: Boolean(element.checked) },
      ]),
    )

    const initialFocus = panel?.querySelector<HTMLElement>(FOCUSABLE_SELECTOR)
    ;(initialFocus ?? panel)?.focus()

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation()
        if (isDiscardConfirmOpenRef.current) {
          cancelDiscard()
          return
        }
        requestClose()
        return
      }

      if (event.key !== 'Tab') return

      // While the discard confirmation is open, keep focus inside it.
      if (isDiscardConfirmOpenRef.current) {
        const discardPanel = discardPanelRef.current
        if (!discardPanel) return
        const items = Array.from(
          discardPanel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        ).filter((element) => element.getClientRects().length > 0)
        if (items.length === 0) return
        const first = items[0]
        const last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first.focus()
        } else if (!discardPanel.contains(document.activeElement)) {
          event.preventDefault()
          first.focus()
        }
        return
      }

      if (!panel) return
      const items = Array.from(
        panel.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
      ).filter((element) => element.getClientRects().length > 0)

      if (items.length === 0) {
        event.preventDefault()
        panel.focus()
        return
      }

      const first = items[0]
      const last = items[items.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener('keydown', handleKeyDown, true)
    return () => {
      document.removeEventListener('keydown', handleKeyDown, true)
      document.body.style.overflow = previousOverflow
      initialFieldsRef.current.clear()
      previousFocus?.focus?.()
    }
  }, [isOpen, requestClose, cancelDiscard])

  /* Motion: the panel materializes (scale + rise), the scrim only dims —
     and the exit retraces the exact entry path. Reduced motion swaps the
     spring for a plain cross-fade (§14). */
  const panelTransition = reduceMotion
    ? { duration: 0.15 }
    : ({ type: 'spring', bounce: 0, duration: 0.3 } as const)
  const panelState = reduceMotion
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, scale: 0.96, y: 12 },
        animate: { opacity: 1, scale: 1, y: 0 },
        exit: { opacity: 0, scale: 0.96, y: 12 },
      }
  const scrimTransition = { duration: reduceMotion ? 0.15 : 0.2 }

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <motion.button
            type="button"
            aria-label="Close modal overlay"
            onClick={() => (isDiscardConfirmOpen ? cancelDiscard() : requestClose())}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={scrimTransition}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
          />

          <motion.div
            ref={panelRef}
            role={variant}
            aria-modal="true"
            aria-busy={isBusy || undefined}
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            tabIndex={-1}
            {...panelState}
            transition={panelTransition}
            className="relative z-[101] w-full max-w-4xl overflow-hidden rounded-lg border border-slate-200 bg-white shadow-raise outline-none"
          >
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
              <h2
                id={titleId}
                className="text-base font-semibold text-slate-900"
              >
                {title}
              </h2>

              <button
                type="button"
                aria-label="Close dialog"
                title="Close dialog"
                onClick={requestClose}
                disabled={isBusy}
                className={iconBareButtonClassName}
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="max-h-[85vh] overflow-y-auto">{children}</div>
          </motion.div>

          <AnimatePresence>
            {isDiscardConfirmOpen && (
              <motion.div
                ref={discardPanelRef}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby={discardTitleId}
                aria-describedby={discardDescriptionId}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={scrimTransition}
                className="absolute inset-0 z-[110] flex items-center justify-center p-4"
              >
                <div className="absolute inset-0 bg-slate-950/40" aria-hidden="true" />
                <motion.div
                  {...panelState}
                  transition={
                    reduceMotion ? { duration: 0.15 } : { type: 'spring', bounce: 0, duration: 0.2 }
                  }
                  className="relative w-full max-w-md rounded-lg border border-slate-200 bg-white p-5 shadow-raise"
                >
                  <h3
                    id={discardTitleId}
                    className="text-base font-semibold text-slate-900"
                  >
                    Discard changes?
                  </h3>
                  <p
                    id={discardDescriptionId}
                    className="mt-2 text-sm leading-6 text-slate-600"
                  >
                    This form has unsaved changes. If you discard them, your edits
                    will be lost.
                  </p>
                  <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                    <button
                      type="button"
                      onClick={cancelDiscard}
                      className={secondaryButtonClassName}
                    >
                      Keep editing
                    </button>
                    <button
                      type="button"
                      onClick={confirmDiscard}
                      className={dangerButtonClassName}
                    >
                      Discard changes
                    </button>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}
    </AnimatePresence>
  )
}

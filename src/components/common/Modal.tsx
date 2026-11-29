import {
  useCallback,
  useEffect,
  useId,
  useRef,
  type ReactNode,
} from 'react'
import { X } from 'lucide-react'

interface ModalProps {
  isOpen: boolean
  title: string
  onClose: () => void
  children: ReactNode
  /** Warn before discarding unsaved form edits. */
  isDirty?: boolean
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
  variant = 'dialog',
  descriptionId,
}: ModalProps) {
  const panelRef = useRef<HTMLDivElement>(null)
  const titleId = useId()
  const onCloseRef = useRef(onClose)
  const isDirtyRef = useRef(isDirty)
  const initialFieldsRef = useRef<Map<Element, FieldSnapshot>>(new Map())

  useEffect(() => {
    onCloseRef.current = onClose
    isDirtyRef.current = isDirty
  }, [onClose, isDirty])

  const requestClose = useCallback(() => {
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

    if ((isDirtyRef.current || changed) && !window.confirm('Discard your unsaved changes?')) {
      return
    }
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
        requestClose()
        return
      }

      if (event.key !== 'Tab' || !panel) return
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
  }, [isOpen, requestClose])

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close modal overlay"
        onClick={requestClose}
        className="absolute inset-0 bg-slate-950/40 backdrop-blur-sm"
      />

      <div
        ref={panelRef}
        role={variant}
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        className="relative z-[101] w-full max-w-4xl overflow-hidden rounded-3xl border border-emerald-100 bg-white shadow-2xl outline-none"
      >
        <div className="flex items-center justify-between border-b border-emerald-100 px-5 py-4 sm:px-6">
          <h2
            id={titleId}
            className="text-lg font-semibold text-slate-900 sm:text-xl"
          >
            {title}
          </h2>

          <button
            type="button"
            aria-label="Close dialog"
            onClick={requestClose}
            className="inline-flex h-10 w-10 items-center justify-center rounded-2xl text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="max-h-[85vh] overflow-y-auto">{children}</div>
      </div>
    </div>
  )
}

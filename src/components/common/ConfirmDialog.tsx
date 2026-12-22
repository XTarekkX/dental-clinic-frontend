import { useId } from 'react'
import { AlertTriangle } from 'lucide-react'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  isOpen: boolean
  title: string
  description: string
  confirmLabel?: string
  isConfirming?: boolean
  onConfirm: () => void
  onClose: () => void
}

export function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = 'Confirm',
  isConfirming = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  const descriptionId = useId()

  return (
    <Modal
      isOpen={isOpen}
      title={title}
      onClose={onClose}
      variant="alertdialog"
      descriptionId={descriptionId}
    >
      <div className="p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 shrink-0 text-clay-500 mt-1" />
          <div>
            <p
              id={descriptionId}
              className="text-sm leading-6 text-slate-600"
            >
              {description}
            </p>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onClose}
          disabled={isConfirming}
          className="rounded-lg border border-slate-400 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-70"
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isConfirming}
          className="rounded-lg bg-clay-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-clay-700 disabled:opacity-70"
        >
          {isConfirming ? 'Working...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

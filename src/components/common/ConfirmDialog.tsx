import { useId } from 'react'
import { AlertTriangle, Loader2 } from 'lucide-react'
import { Modal } from './Modal'
import {
  dangerButtonClassName,
  secondaryButtonClassName,
} from '../../utils/formStyles'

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
      isBusy={isConfirming}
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
          className={secondaryButtonClassName}
        >
          Cancel
        </button>
        <button
          type="button"
          onClick={onConfirm}
          disabled={isConfirming}
          className={dangerButtonClassName}
        >
          {isConfirming && (
            <Loader2
              className="h-4 w-4 animate-spin"
              aria-hidden="true"
            />
          )}
          {isConfirming ? 'Working...' : confirmLabel}
        </button>
      </div>
    </Modal>
  )
}

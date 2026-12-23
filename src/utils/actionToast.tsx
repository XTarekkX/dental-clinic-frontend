import toast from 'react-hot-toast'
import { primaryCompactButtonClassName } from './formStyles'

/** Success toast with a single next-step link. */
export function showActionToast(
  message: string,
  label: string,
  onClick: () => void,
) {
  return toast.custom((toastInstance) => (
    <div className="flex items-center gap-3 rounded-lg bg-white px-4 py-3 border border-slate-200 shadow-raise">
      <span className="text-sm font-medium text-slate-800">{message}</span>
      <button
        type="button"
        onClick={() => {
          toast.dismiss(toastInstance.id)
          onClick()
        }}
        className={`min-h-[40px] text-xs ${primaryCompactButtonClassName}`}
      >
        {label}
      </button>
    </div>
  ))
}

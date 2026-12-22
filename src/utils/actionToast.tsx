import toast from 'react-hot-toast'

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
        className="inline-flex min-h-[40px] items-center rounded-lg bg-brand-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-brand-700"
      >
        {label}
      </button>
    </div>
  ))
}

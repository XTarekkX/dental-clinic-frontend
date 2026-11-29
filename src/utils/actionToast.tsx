import toast from 'react-hot-toast'

/** Success toast with a single next-step link. */
export function showActionToast(
  message: string,
  label: string,
  onClick: () => void,
) {
  return toast.custom((toastInstance) => (
    <div className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lg ring-1 ring-emerald-100">
      <span className="text-sm font-medium text-slate-800">{message}</span>
      <button
        type="button"
        onClick={() => {
          toast.dismiss(toastInstance.id)
          onClick()
        }}
        className="rounded-xl bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700"
      >
        {label}
      </button>
    </div>
  ))
}

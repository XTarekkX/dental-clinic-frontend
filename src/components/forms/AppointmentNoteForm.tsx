import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  editNoteSchema,
  type EditNoteFormValues,
} from '../../validation/editNoteSchema'

interface AppointmentNoteFormProps {
  onSubmit: (content: string) => void
  isSubmitting?: boolean
}

export function AppointmentNoteForm({
  onSubmit,
  isSubmitting = false,
}: AppointmentNoteFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EditNoteFormValues>({
    resolver: zodResolver(editNoteSchema),
    defaultValues: {
      content: '',
    },
  })

  const inputClassName =
    'w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500'

  return (
    <form onSubmit={handleSubmit((values) => onSubmit(values.content))}>
      <div className="space-y-5 p-5 sm:p-6">
        <div>
          <label
            htmlFor="content"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Appointment Note
          </label>
          <textarea
            id="content"
            rows={8}
            {...register('content')}
            className={`${inputClassName} resize-none`}
            placeholder="Write the clinical note for this appointment..."
          />
          {errors.content && (
            <p className="mt-1 text-xs text-red-600">{errors.content.message}</p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-emerald-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Saving...' : 'Add note'}
        </button>
      </div>
    </form>
  )
}
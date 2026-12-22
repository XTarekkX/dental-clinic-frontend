import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  appointmentSchema,
  type AppointmentFormValues,
} from '../../validation/appointmentSchema'
import { appointmentReasons } from '../../utils/appointmentReasons'
import { useApplyServerErrors } from '../../hooks/serverErrorsStore'
import { inputClassName, labelClassName } from '../../utils/formStyles'

interface AppointmentFormSubmitValues {
  scheduledAt: string
  durationMinutes: number
  reason: string
}

interface AppointmentFormProps {
  onSubmit: (values: AppointmentFormSubmitValues) => void
  isSubmitting?: boolean
}

const durationOptions = [15, 30, 45, 60, 90, 120]

export function AppointmentForm({
  onSubmit,
  isSubmitting = false,
}: AppointmentFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      scheduledAt: '',
      durationMinutes: 30,
      reason: '',
    },
  })

  const { summary } = useApplyServerErrors(setError, clearErrors)


  const submitHandler = (values: AppointmentFormValues) => {
    onSubmit({
      scheduledAt: values.scheduledAt,
      durationMinutes: values.durationMinutes,
      reason: values.reason,
    })
  }

  return (
    <form onSubmit={handleSubmit(submitHandler)}>
      {summary && (
        <p
          role="alert"
          className="mx-5 mt-5 rounded-lg border border-clay-200 bg-clay-50 px-4 py-3 text-sm text-clay-700 sm:mx-6"
        >
          {summary}
        </p>
      )}
      <div className="grid grid-cols-1 gap-5 p-5 sm:p-6">
        <div>
          <label
            htmlFor="scheduledAt"
            className={labelClassName}
          >
            Appointment Date & Time
          </label>
          <input
            id="scheduledAt"
            type="datetime-local"
            {...register('scheduledAt')}
            className={inputClassName}
          />
          {errors.scheduledAt && (
            <p className="mt-1 text-xs text-clay-600">
              {errors.scheduledAt.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="durationMinutes"
            className={labelClassName}
          >
            Duration
          </label>
          <select
            id="durationMinutes"
            {...register('durationMinutes', { valueAsNumber: true })}
            className={inputClassName}
          >
            {durationOptions.map((minutes) => (
              <option key={minutes} value={minutes}>
                {minutes} minutes
              </option>
            ))}
          </select>
          {errors.durationMinutes && (
            <p className="mt-1 text-xs text-clay-600">
              {errors.durationMinutes.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="reason"
            className={labelClassName}
          >
            Reason
          </label>
          <select
            id="reason"
            {...register('reason')}
            className={inputClassName}
          >
            <option value="">Select reason</option>
            {appointmentReasons.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
          {errors.reason && (
            <p className="mt-1 text-xs text-clay-600">
              {errors.reason.message}
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-slate-200 bg-slate-50 px-5 py-4 sm:flex-row sm:items-center sm:justify-end sm:px-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:opacity-70"
        >
          {isSubmitting ? 'Saving...' : 'Create appointment'}
        </button>
      </div>
    </form>
  )
}

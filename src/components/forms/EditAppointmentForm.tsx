import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import {
  appointmentSchema,
  type AppointmentFormValues,
} from '../../validation/appointmentSchema'
import type { Appointment } from '../../types/appointment.types'
import { appointmentReasons } from '../../utils/appointmentReasons'
import { useApplyServerErrors } from '../../hooks/serverErrorsStore'
import { inputClassName, labelClassName } from '../../utils/formStyles'

interface EditAppointmentFormProps {
  appointment: Appointment
  onSubmit: (values: {
    scheduledAt: string
    durationMinutes: number
    reason: string
  }) => void
  isSubmitting?: boolean
}

const durationOptions = [15, 30, 45, 60, 90, 120]

function toDateTimeLocal(value: string) {
  const date = new Date(value)
  const pad = (num: number) => String(num).padStart(2, '0')
  const year = date.getFullYear()
  const month = pad(date.getMonth() + 1)
  const day = pad(date.getDate())
  const hours = pad(date.getHours())
  const minutes = pad(date.getMinutes())
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

export function EditAppointmentForm({
  appointment,
  onSubmit,
  isSubmitting = false,
}: EditAppointmentFormProps) {
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<AppointmentFormValues>({
    resolver: zodResolver(appointmentSchema),
    defaultValues: {
      scheduledAt: toDateTimeLocal(appointment.scheduledAt),
      durationMinutes: appointment.durationMinutes,
      reason: appointmentReasons.includes(
        appointment.reason as (typeof appointmentReasons)[number],
      )
        ? appointment.reason
        : '',
    },
  })

  const { summary } = useApplyServerErrors(setError, clearErrors)


  const submitHandler = (values: AppointmentFormValues) => {
    onSubmit(values)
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
          {isSubmitting ? 'Saving...' : 'Save changes'}
        </button>
      </div>
    </form>
  )
}

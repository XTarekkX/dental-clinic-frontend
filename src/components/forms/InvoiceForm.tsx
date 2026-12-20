import { useMemo } from 'react'
import { Controller, useFieldArray, useForm, useWatch } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Plus, Trash2 } from 'lucide-react'
import { usePatientAppointments } from '../../hooks/usePatientAppointments'
import {
  invoiceSchema,
  type InvoiceFormValues,
} from '../../validation/invoiceSchema'
import { formatCurrency, formatDate, formatTime } from '../../utils/formatters'
import { operationTypeOptions } from '../../utils/operationTypes'
import { useApplyServerErrors } from '../../hooks/serverErrorsStore'
import { SearchableSelect } from '../common/SearchableSelect'
import { appointmentStatusLabels } from '../../utils/status'
import {
  errorTextClassName,
  formFooterClassName,
  inputClassName,
  labelClassName,
  submitButtonClassName,
} from '../../utils/formStyles'
import type { Patient } from '../../types/patient.types'
import type { Invoice, InvoiceRequest } from '../../types/invoice.types'

interface InvoiceFormProps {
  patients: Patient[]
  invoice?: Invoice | null
  onSubmit: (values: InvoiceRequest) => void
  isSubmitting?: boolean
}

export function InvoiceForm({
  patients,
  invoice = null,
  onSubmit,
  isSubmitting = false,
}: InvoiceFormProps) {
  const defaultValues = useMemo<InvoiceFormValues>(
    () => ({
      patientId: invoice?.patientId ?? 0,
      appointmentId: invoice?.appointmentId ? String(invoice.appointmentId) : '',
      items:
        invoice?.items.map((item) => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
        })) ?? [{ description: '', quantity: 1, unitPrice: 0 }],
      discount: invoice?.discount ?? 0,
      tax: invoice?.tax ?? 0,
      dueDate: invoice?.dueDate ?? '',
      notes: invoice?.notes ?? '',
    }),
    [invoice],
  )

  const {
    register,
    control,
    handleSubmit,
    setValue,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<InvoiceFormValues>({
    resolver: zodResolver(invoiceSchema),
    defaultValues,
  })

  const { summary } = useApplyServerErrors(setError, clearErrors)

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'items',
  })

  const selectedPatientId = Number(useWatch({ control, name: 'patientId' }) ?? 0)
  const appointmentsQuery = usePatientAppointments(
    selectedPatientId > 0 ? selectedPatientId : null,
  )
  const watchedItems = useWatch({ control, name: 'items' }) ?? []
  const watchedDiscount = Number(useWatch({ control, name: 'discount' }) ?? 0)
  const watchedTax = Number(useWatch({ control, name: 'tax' }) ?? 0)
  const subtotal = watchedItems.reduce((sum, item) => {
    const quantity = Number(item.quantity) || 0
    const unitPrice = Number(item.unitPrice) || 0
    return sum + quantity * unitPrice
  }, 0)
  const netAmount = Math.max(0, subtotal - watchedDiscount + watchedTax)

  const submitHandler = (values: InvoiceFormValues) => {
    onSubmit({
      patientId: values.patientId,
      appointmentId: values.appointmentId ? Number(values.appointmentId) : null,
      items: values.items.map((item) => ({
        description: item.description.trim(),
        quantity: item.quantity,
        unitPrice: item.unitPrice,
      })),
      discount: values.discount,
      tax: values.tax,
      dueDate: values.dueDate || null,
      notes: values.notes?.trim() || null,
    })
  }

  return (
    <form onSubmit={handleSubmit(submitHandler)}>
      {summary && (
        <p
          role="alert"
          className="mx-5 mt-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:mx-6"
        >
          {summary}
        </p>
      )}
      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div>
          <Controller
            control={control}
            name="patientId"
            render={({ field, fieldState }) => (
              <SearchableSelect
                id="patientId"
                label="Patient"
                options={patients}
                value={
                  patients.find((patient) => patient.id === field.value) ?? null
                }
                onChange={(patient) => {
                  field.onChange(patient.id)
                  // The linked appointment belongs to the previous patient.
                  setValue('appointmentId', '')
                }}
                onBlur={field.onBlur}
                getOptionLabel={(patient) =>
                  `${patient.firstName} ${patient.lastName}`
                }
                placeholder="Search patient..."
                emptyMessage="No matching patient."
                errorMessage={fieldState.error?.message}
                disabled={isSubmitting}
              />
            )}
          />
        </div>

        <div>
          <label htmlFor="appointmentId" className={labelClassName}>
            Appointment
          </label>
          <select
            id="appointmentId"
            {...register('appointmentId')}
            disabled={selectedPatientId <= 0 || appointmentsQuery.isLoading}
            title={
              selectedPatientId <= 0
                ? 'Select a patient first to link an appointment'
                : undefined
            }
            className={inputClassName}
          >
            <option value="">
              {selectedPatientId <= 0
                ? 'Select patient first'
                : appointmentsQuery.isLoading
                  ? 'Loading appointments...'
                  : 'No linked appointment'}
            </option>
            {(appointmentsQuery.data ?? []).map((appointment) => (
              <option key={appointment.id} value={appointment.id}>
                {formatDate(appointment.scheduledAt)} at{' '}
                {formatTime(appointment.scheduledAt)} · {appointment.reason} ·{' '}
                {appointmentStatusLabels[appointment.status]}
              </option>
            ))}
          </select>
          {selectedPatientId <= 0 && (
            <p className={errorTextClassName}>
              Choose a patient before linking an appointment.
            </p>
          )}
          {selectedPatientId > 0 &&
            !appointmentsQuery.isLoading &&
            (appointmentsQuery.data ?? []).length === 0 && (
              <p className="mt-2 text-xs text-slate-500">
                This patient has no appointments yet.
              </p>
            )}
          {errors.appointmentId?.message && (
            <p className={errorTextClassName}>
              {errors.appointmentId.message}
            </p>
          )}
        </div>

        <div>
          <label htmlFor="dueDate" className={labelClassName}>
            Due date
          </label>
          <input
            id="dueDate"
            type="date"
            {...register('dueDate')}
            className={inputClassName}
          />
          {errors.dueDate?.message && (
            <p className={errorTextClassName}>{errors.dueDate.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h3 className="text-sm font-semibold text-slate-900">Line items</h3>
            <button
              type="button"
              onClick={() => append({ description: '', quantity: 1, unitPrice: 0 })}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-50"
            >
              <Plus className="h-4 w-4" />
              Add item
            </button>
          </div>

          <div className="space-y-4">
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:grid-cols-[1fr_96px_140px_44px]"
              >
                <div>
                  <Controller
                    control={control}
                    name={`items.${index}.description`}
                    render={({ field, fieldState }) => (
                      <SearchableSelect
                        id={`item-description-${index}`}
                        label="Description"
                        options={operationTypeOptions(
                          watchedItems[index]?.description,
                        )}
                        value={field.value || null}
                        onChange={field.onChange}
                        onBlur={field.onBlur}
                        getOptionLabel={(description) => description}
                        placeholder="e.g. consultation, filling, crown"
                        emptyMessage="No matching item in the catalog."
                        errorMessage={fieldState.error?.message}
                        disabled={isSubmitting}
                      />
                    )}
                  />
                </div>

                <div>
                  <label
                    htmlFor={`item-quantity-${index}`}
                    className={labelClassName}
                  >
                    Quantity
                  </label>
                  <input
                    id={`item-quantity-${index}`}
                    type="number"
                    min={1}
                    step={1}
                    {...register(`items.${index}.quantity`, {
                      valueAsNumber: true,
                    })}
                    className={inputClassName}
                  />
                  {errors.items?.[index]?.quantity && (
                    <p className={errorTextClassName}>
                      {errors.items[index]?.quantity?.message}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor={`item-unit-price-${index}`}
                    className={labelClassName}
                  >
                    Unit price
                  </label>
                  <input
                    id={`item-unit-price-${index}`}
                    type="number"
                    min={0}
                    step="0.01"
                    {...register(`items.${index}.unitPrice`, {
                      valueAsNumber: true,
                    })}
                    className={inputClassName}
                  />
                  {errors.items?.[index]?.unitPrice && (
                    <p className={errorTextClassName}>
                      {errors.items[index]?.unitPrice?.message}
                    </p>
                  )}
                </div>

                <div className="flex items-end">
                  <button
                    type="button"
                    aria-label="Remove line item"
                    title={
                      fields.length === 1
                        ? 'An invoice needs at least one line item'
                        : 'Remove line item'
                    }
                    onClick={() => remove(index)}
                    disabled={fields.length === 1}
                    className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
          {errors.items?.root && (
            <p className={errorTextClassName}>{errors.items.root.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="discount" className={labelClassName}>
            Discount
          </label>
          <input
            id="discount"
            type="number"
            min={0}
            step="0.01"
            {...register('discount', { valueAsNumber: true })}
            className={inputClassName}
          />
          {errors.discount && (
            <p className={errorTextClassName}>{errors.discount.message}</p>
          )}
        </div>

        <div>
          <label htmlFor="tax" className={labelClassName}>
            Tax
          </label>
          <input
            id="tax"
            type="number"
            min={0}
            step="0.01"
            {...register('tax', { valueAsNumber: true })}
            className={inputClassName}
          />
          {errors.tax && (
            <p className={errorTextClassName}>{errors.tax.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="notes" className={labelClassName}>
            Notes
          </label>
          <textarea
            id="notes"
            rows={3}
            {...register('notes')}
            className={`${inputClassName} resize-none`}
            placeholder="Internal billing notes..."
          />
          {errors.notes && (
            <p className={errorTextClassName}>{errors.notes.message}</p>
          )}
        </div>

        <div className="sm:col-span-2">
          <div className="grid grid-cols-1 gap-4 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm sm:grid-cols-3">
            <div>
              <p className="text-xs font-semibold text-slate-500">Subtotal</p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatCurrency(subtotal)}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">
                Adjustments
              </p>
              <p className="mt-1 font-semibold text-slate-900">
                {formatCurrency(watchedTax - watchedDiscount)}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold text-slate-500">Net amount</p>
              <p className="mt-1 font-semibold text-emerald-700">
                {formatCurrency(netAmount)}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className={formFooterClassName}>
        <button
          type="submit"
          disabled={isSubmitting}
          className={submitButtonClassName}
        >
          {isSubmitting ? 'Saving...' : invoice ? 'Update invoice' : 'Create invoice'}
        </button>
      </div>
    </form>
  )
}

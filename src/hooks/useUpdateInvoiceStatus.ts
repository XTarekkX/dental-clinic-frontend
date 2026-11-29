import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerErrors } from './serverErrorsStore'
import toast from 'react-hot-toast'
import { updateInvoiceStatus } from '../api/invoices.api'
import { queryKeys } from '../utils/queryKeys'
import type { InvoiceStatus } from '../types/invoice.types'

interface UpdateInvoiceStatusPayload {
  id: number
  status: InvoiceStatus
}

export const useUpdateInvoiceStatus = () => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: ({ id, status }: UpdateInvoiceStatusPayload) =>
      updateInvoiceStatus(id, status),
    onSuccess: (invoice) => {
      clear()
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      queryClient.invalidateQueries({
        queryKey: queryKeys.invoices.detail(invoice.id),
      })
      toast.success('Invoice status updated')
    },
    onError: (error) => {
      report(error, 'Failed to update invoice status')
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerErrors } from './serverErrorsStore'
import toast from 'react-hot-toast'
import { deleteInvoice } from '../api/invoices.api'
import { queryKeys } from '../utils/queryKeys'

interface UseDeleteInvoiceOptions {
  onSuccess?: () => void
}

export const useDeleteInvoice = ({ onSuccess }: UseDeleteInvoiceOptions = {}) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (id: number) => deleteInvoice(id),
    onSuccess: () => {
      clear()
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      toast.success('Invoice deleted successfully')
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to delete invoice')
    },
  })
}

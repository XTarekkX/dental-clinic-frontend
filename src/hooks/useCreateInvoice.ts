import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createInvoice } from '../api/invoices.api'
import { queryKeys } from '../utils/queryKeys'
import { APP_ROUTES } from '../utils/constants'
import { showActionToast } from '../utils/actionToast'
import { useServerErrors } from './serverErrorsStore'
import type { InvoiceRequest } from '../types/invoice.types'

interface UseCreateInvoiceOptions {
  onSuccess?: () => void
}

export const useCreateInvoice = ({ onSuccess }: UseCreateInvoiceOptions = {}) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: InvoiceRequest) => createInvoice(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invoices.all })
      clear()
      showActionToast('Invoice created successfully', 'View invoices', () => navigate(APP_ROUTES.invoices))
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to create invoice')
    },
  })
}

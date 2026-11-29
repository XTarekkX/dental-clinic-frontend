import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { updateExpense } from '../api/expenses.api'
import { queryKeys } from '../utils/queryKeys'
import { useServerErrors } from './serverErrorsStore'
import type { ExpenseRequest } from '../types/expense.types'

interface UpdateExpensePayload {
  id: number
  values: ExpenseRequest
}

interface UseUpdateExpenseOptions {
  onSuccess?: () => void
}

export const useUpdateExpense = ({
  onSuccess,
}: UseUpdateExpenseOptions = {}) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: ({ id, values }: UpdateExpensePayload) =>
      updateExpense(id, values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      clear()
      toast.success('Expense updated successfully')
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to update expense')
    },
  })
}

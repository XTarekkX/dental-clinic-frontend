import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createExpense } from '../api/expenses.api'
import { queryKeys } from '../utils/queryKeys'
import { useServerErrors } from './serverErrorsStore'
import type { Expense, ExpenseRequest } from '../types/expense.types'

interface UseCreateExpenseOptions {
  onSuccess?: (expense: Expense) => void
}

export const useCreateExpense = ({
  onSuccess,
}: UseCreateExpenseOptions = {}) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: ExpenseRequest) => createExpense(payload),
    onSuccess: (expense) => {
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      clear()
      toast.success('Expense created successfully')
      onSuccess?.(expense)
    },
    onError: (error) => {
      report(error, 'Failed to create expense')
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerErrors } from './serverErrorsStore'
import toast from 'react-hot-toast'
import { deleteExpense } from '../api/expenses.api'
import { queryKeys } from '../utils/queryKeys'

interface UseDeleteExpenseOptions {
  onSuccess?: () => void
}

export const useDeleteExpense = ({
  onSuccess,
}: UseDeleteExpenseOptions = {}) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (id: number) => deleteExpense(id),
    onSuccess: () => {
      clear()
      queryClient.invalidateQueries({ queryKey: queryKeys.expenses.all })
      toast.success('Expense deleted successfully')
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to delete expense')
    },
  })
}

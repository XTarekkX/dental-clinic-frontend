import { useMutation, useQueryClient } from '@tanstack/react-query'
import toast from 'react-hot-toast'
import { createOperation } from '../api/operations.api'
import { queryKeys } from '../utils/queryKeys'
import { useServerErrors } from './serverErrorsStore'
import type { OperationRequest } from '../types/operation.types'

interface UseCreateOperationOptions {
  patientId: number
  onSuccess?: () => void
}

export const useCreateOperation = ({
  patientId,
  onSuccess,
}: UseCreateOperationOptions) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: OperationRequest) => createOperation(payload),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.patients.operations(patientId),
      })
      clear()
      toast.success('Operation created successfully')
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to create operation')
    },
  })
}

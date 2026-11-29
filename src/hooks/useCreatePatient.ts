import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createPatient } from '../api/patients.api'
import { queryKeys } from '../utils/queryKeys'
import { APP_ROUTES } from '../utils/constants'
import { showActionToast } from '../utils/actionToast'
import { useServerErrors } from './serverErrorsStore'
import type { PatientRequest } from '../types/patient.types'

interface UseCreatePatientOptions {
  onSuccess?: () => void
}

export const useCreatePatient = (options?: UseCreatePatientOptions) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: PatientRequest) => createPatient(payload),
    onSuccess: (patient) => {
      queryClient.invalidateQueries({
        queryKey: queryKeys.patients.all,
      })
      clear()
      showActionToast('Patient created successfully', 'View patient', () => navigate(`${APP_ROUTES.patients}/${patient.id}`))
      options?.onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to create patient')
    },
  })
}

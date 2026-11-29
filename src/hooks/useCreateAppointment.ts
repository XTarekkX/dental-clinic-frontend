import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useNavigate } from 'react-router-dom'
import { createAppointment } from '../api/appointments.api'
import { queryKeys } from '../utils/queryKeys'
import { APP_ROUTES } from '../utils/constants'
import { showActionToast } from '../utils/actionToast'
import { useServerErrors } from './serverErrorsStore'
import type { AppointmentRequest } from '../types/appointment.types'

interface UseCreateAppointmentOptions {
  patientId?: number
  onSuccess?: () => void
}

export const useCreateAppointment = (
  options?: UseCreateAppointmentOptions,
) => {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: AppointmentRequest) => createAppointment(payload),
    onSuccess: () => {
      if (options?.patientId) {
        queryClient.invalidateQueries({
          queryKey: queryKeys.patients.appointments(options.patientId),
        })
      }

      queryClient.invalidateQueries({
        queryKey: queryKeys.dashboard.stats,
      })

      queryClient.invalidateQueries({
        queryKey: queryKeys.appointments.all,
      })

      clear()
      showActionToast('Appointment created successfully', 'View calendar', () => navigate(APP_ROUTES.appointments))
      options?.onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to create appointment')
    },
  })
}

import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerErrors } from './serverErrorsStore'
import toast from 'react-hot-toast'
import { createNote } from '../api/notes.api'
import { queryKeys } from '../utils/queryKeys'
import type { NoteRequest } from '../types/note.types'

interface UseCreateNoteOptions {
  patientId: number
  onSuccess?: () => void
}

export const useCreateNote = ({
  patientId,
  onSuccess,
}: UseCreateNoteOptions) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (payload: NoteRequest) => createNote(payload),
    onSuccess: () => {
      clear()
      queryClient.invalidateQueries({
        queryKey: queryKeys.patients.notes(patientId),
      })
      toast.success('Note added successfully')
      onSuccess?.()
    },
    onError: (error) => {
      report(error, 'Failed to create note')
    },
  })
}
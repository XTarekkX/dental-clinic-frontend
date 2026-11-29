import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useServerErrors } from './serverErrorsStore'
import toast from 'react-hot-toast'
import { deleteNote } from '../api/notes.api'
import { queryKeys } from '../utils/queryKeys'

interface UseDeleteNoteOptions {
  patientId: number
}

export const useDeleteNote = ({ patientId }: UseDeleteNoteOptions) => {
  const queryClient = useQueryClient()
  const { report, clear } = useServerErrors()

  return useMutation({
    mutationFn: (noteId: number) => deleteNote(noteId),
    onSuccess: () => {
      clear()
      queryClient.invalidateQueries({
        queryKey: queryKeys.patients.notes(patientId),
      })
      toast.success('Note deleted successfully')
    },
    onError: (error) => {
      report(error, 'Failed to delete note')
    },
  })
}
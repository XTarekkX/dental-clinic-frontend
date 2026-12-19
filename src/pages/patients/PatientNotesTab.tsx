import { Pencil, Trash2 } from 'lucide-react'
import type { Note } from '../../types/note.types'
import { EmptyState } from '../../components/common/EmptyState'
import { formatDateTime } from '../../utils/formatters'
import { useAuthStore } from '../../store/authStore'
import { canManageDoctorOwnedRecord } from '../../utils/ownership'

interface PatientNotesTabProps {
  notes: Note[]
  onEdit: (note: Note) => void
  onDelete: (note: Note) => void
}

export function PatientNotesTab({
  notes,
  onEdit,
  onDelete,
}: PatientNotesTabProps) {
  const user = useAuthStore((state) => state.user)

  if (notes.length === 0) {
    return (
      <EmptyState
        title="No clinical notes found"
        description="Doctor notes for this patient will appear here once added."
      />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        {notes.length} note{notes.length !== 1 ? 's' : ''}
      </p>

      {notes.map((note) => {
        const canManageNote = canManageDoctorOwnedRecord(user, note)

        return (
          <article
            key={note.id}
            className="rounded-lg border border-slate-200 bg-white p-4"
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <h3 className="text-sm font-medium text-slate-900">
                  {note.doctorFullName}
                </h3>
                <p className="mt-0.5 text-xs text-slate-500">
                  Added {formatDateTime(note.createdAt)}
                </p>
                {note.appointmentDate && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    Appointment: {formatDateTime(note.appointmentDate)}
                  </p>
                )}
              </div>

              {canManageNote && (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => onEdit(note)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50"
                  >
                    <Pencil className="h-3 w-3" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(note)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50"
                  >
                    <Trash2 className="h-3 w-3" />
                    Delete
                  </button>
                </div>
              )}
            </div>

            <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700 whitespace-pre-wrap">
              {note.content}
            </div>
          </article>
        )
      })}
    </div>
  )
}
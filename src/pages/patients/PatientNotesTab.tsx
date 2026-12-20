import { Pencil, Trash2 } from 'lucide-react'
import type { Note } from '../../types/note.types'
import { EmptyState } from '../../components/common/EmptyState'
import { ActionMenu } from '../../components/common/ActionMenu'
import { formatDateTime } from '../../utils/formatters'
import { useAuthStore } from '../../store/authStore'
import { canManageDoctorOwnedRecord } from '../../utils/ownership'

interface PatientNotesTabProps {
  notes: Note[]
  onEdit: (note: Note) => void
  onDelete: (note: Note) => void
  /** Shown as the empty-state call to action (guideline §5). */
  onCreateNote?: () => void
}

export function PatientNotesTab({
  notes,
  onEdit,
  onDelete,
  onCreateNote,
}: PatientNotesTabProps) {
  const user = useAuthStore((state) => state.user)

  if (notes.length === 0) {
    return (
      <EmptyState
        title="No clinical notes found"
        description="Doctor notes for this patient will appear here once added."
        actionLabel={onCreateNote ? 'New note' : undefined}
        onAction={onCreateNote}
      />
    )
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-slate-500">
        {notes.length} note{notes.length !== 1 ? 's' : ''}
      </p>

      <div className="divide-y divide-slate-100 overflow-hidden rounded-lg border border-slate-200 bg-white">
        {notes.map((note) => {
          const canManageNote = canManageDoctorOwnedRecord(user, note)

          return (
            <article key={note.id} className="px-4 py-4">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <h3 className="text-sm font-medium text-slate-900">
                    {note.doctorFullName}
                  </h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Added {formatDateTime(note.createdAt)}
                  </p>
                  {note.appointmentDate && (
                    <p className="mt-1 text-xs text-slate-500">
                      Appointment: {formatDateTime(note.appointmentDate)}
                    </p>
                  )}
                </div>

                {canManageNote && (
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onEdit(note)}
                      className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-50"
                    >
                      <Pencil className="h-4 w-4" aria-hidden="true" />
                      Edit
                    </button>
                    <ActionMenu
                      label={`More actions for note from ${note.doctorFullName}`}
                      items={[
                        {
                          label: 'Delete note',
                          icon: Trash2,
                          onClick: () => onDelete(note),
                          danger: true,
                          separator: true,
                        },
                      ]}
                    />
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
    </div>
  )
}
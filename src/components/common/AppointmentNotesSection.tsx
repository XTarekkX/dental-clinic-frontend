import { Plus } from 'lucide-react'
import type { Note } from '../../types/note.types'
import { EmptyState } from './EmptyState'
import { formatDateTime } from '../../utils/formatters'

interface AppointmentNotesSectionProps {
  notes: Note[]
  canAddNote: boolean
  onAddNote: () => void
}

export function AppointmentNotesSection({
  notes,
  canAddNote,
  onAddNote,
}: AppointmentNotesSectionProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-slate-500">
          {notes.length} note{notes.length !== 1 ? 's' : ''}
        </p>

        {canAddNote && (
          <button
            type="button"
            onClick={onAddNote}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700"
          >
            <Plus className="h-4 w-4" />
            Add note
          </button>
        )}
      </div>

      {notes.length === 0 ? (
        <EmptyState
          title="No notes for this appointment"
          description={
            canAddNote
              ? 'Add a clinical note for this visit.'
              : 'No notes were linked to this appointment.'
          }
        />
      ) : (
        <div className="space-y-3">
          {notes.map((note) => (
            <article
              key={note.id}
              className="rounded-lg border border-slate-200 bg-white p-4"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h3 className="text-sm font-medium text-slate-900">
                    {note.doctorFullName}
                  </h3>
                  <p className="text-xs text-slate-500">
                    Added {formatDateTime(note.createdAt)}
                  </p>
                </div>
              </div>

              <div className="mt-3 rounded-lg bg-slate-50 p-3 text-sm leading-6 text-slate-700 whitespace-pre-wrap">
                {note.content}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
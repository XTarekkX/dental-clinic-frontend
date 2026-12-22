import { AlertTriangle, Check } from 'lucide-react'

interface PatientAllergyStripProps {
  allergies: string | null | undefined
}

/**
 * Always-visible allergy summary shown under the patient header on every
 * tab, so the one field that can hurt a patient is never buried.
 */
export function PatientAllergyStrip({ allergies }: PatientAllergyStripProps) {
  const hasAllergies = Boolean(allergies && allergies.trim())

  if (!hasAllergies) {
    return (
      <div className="flex items-start gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3">
        <Check className="mt-0.5 h-5 w-5 shrink-0 text-slate-500" aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-medium text-slate-900">Allergies</p>
          <p className="mt-0.5 text-sm leading-6 text-slate-600">
            No known allergies
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex items-start gap-3 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3">
      <AlertTriangle
        className="mt-0.5 h-5 w-5 shrink-0 text-amber-700"
        aria-hidden="true"
      />
      <div className="min-w-0">
        <p className="text-sm font-medium text-amber-900">Allergies</p>
        <p className="mt-0.5 whitespace-pre-wrap text-sm leading-6 text-amber-900">
          {allergies}
        </p>
      </div>
    </div>
  )
}

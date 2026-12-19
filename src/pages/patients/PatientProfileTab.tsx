import type { Patient } from '../../types/patient.types'
import { formatDate, formatFullName } from '../../utils/formatters'

interface PatientProfileTabProps {
  patient: Patient
}

const Field = ({
  label,
  value,
}: {
  label: string
  value: string | number | null | undefined
}) => (
  <div>
    <p className="text-xs text-slate-500">{label}</p>
    <p className="mt-0.5 text-sm text-slate-900">
      {value || '—'}
    </p>
  </div>
)

export function PatientProfileTab({ patient }: PatientProfileTabProps) {
  return (
    <div className="space-y-6">
      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-medium text-slate-900">
              {formatFullName(patient.firstName, patient.lastName)}
            </h2>
            <p className="mt-0.5 text-sm text-slate-500">
              Patient ID #{patient.id}
            </p>
          </div>

          <div className="text-sm text-slate-600">
            Age <span className="font-medium text-slate-900">{patient.age}</span>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
        <Field
          label="Full name"
          value={formatFullName(patient.firstName, patient.lastName)}
        />
        <Field label="Date of birth" value={formatDate(patient.dateOfBirth)} />
        <Field label="Gender" value={patient.gender} />
        <Field label="Phone" value={patient.phone} />
        <Field label="Email" value={patient.email} />
        <Field label="Address" value={patient.address} />
        <Field label="Blood type" value={patient.bloodType} />
        <Field label="Allergies" value={patient.allergies} />
        <Field label="Emergency contact" value={patient.emergencyContact} />
        <Field label="Emergency phone" value={patient.emergencyPhone} />
        <Field label="Created" value={formatDate(patient.createdAt)} />
        <Field label="Last updated" value={formatDate(patient.updatedAt)} />
      </section>
    </div>
  )
}
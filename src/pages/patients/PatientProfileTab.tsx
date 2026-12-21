import type { Patient } from '../../types/patient.types'
import { formatDate, formatFullName, formatGender } from '../../utils/formatters'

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
    <p className="mt-1 text-sm text-slate-900">
      {value || '—'}
    </p>
  </div>
)

export function PatientProfileTab({ patient }: PatientProfileTabProps) {
  return (
    <section className="grid grid-cols-1 gap-x-8 gap-y-4 md:grid-cols-2 xl:grid-cols-3">
      <Field
        label="Full name"
        value={formatFullName(patient.firstName, patient.lastName)}
      />
      <Field label="Age" value={patient.age} />
      <Field label="Date of birth" value={formatDate(patient.dateOfBirth)} />
      <Field label="Gender" value={formatGender(patient.gender)} />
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
  )
}
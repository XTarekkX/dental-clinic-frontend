export type PatientDetailTab =
  'profile'
  | 'appointments'
  | 'notes'
  | 'operations'

export const PATIENT_TABS: PatientDetailTab[] = [
  'profile',
  'appointments',
  'notes',
  'operations',
]

export const patientTabLabels: Record<PatientDetailTab, string> = {
  profile: 'Profile',
  appointments: 'Appointments',
  notes: 'Notes',
  operations: 'Operations',
}

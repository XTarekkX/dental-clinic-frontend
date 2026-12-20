import { Link } from 'react-router-dom'
import { ArrowLeft, Plus } from 'lucide-react'
import { Tabs } from '../../components/common/Tabs'
import { APP_ROUTES } from '../../utils/constants'
import { formatFullName } from '../../utils/formatters'
import { PATIENT_TABS, patientTabLabels, type PatientDetailTab } from './patientTabs'
import type { Patient } from '../../types/patient.types'

const primaryButtonClass =
  'inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2'

interface PatientDetailHeaderProps {
  patient: Patient
  counts: { appointments: number; notes: number; operations: number }
  activeTab: PatientDetailTab
  onChangeTab: (tab: PatientDetailTab) => void
  onNewAppointment: () => void
  onNewNote: () => void
  onNewOperation: () => void
}

/** Back link, record summary, section tabs and the tab's primary action. */
export function PatientDetailHeader({
  patient,
  counts,
  activeTab,
  onChangeTab,
  onNewAppointment,
  onNewNote,
  onNewOperation,
}: PatientDetailHeaderProps) {
  return (
    <div className="flex flex-col gap-4">
      <Link
        to={APP_ROUTES.patients}
        className="inline-flex w-fit items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to patients
      </Link>

      <section className="rounded-lg border border-slate-200 bg-white p-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h1 className="text-xl font-semibold text-slate-900 sm:text-2xl">
              {formatFullName(patient.firstName, patient.lastName)}
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Patient ID #{patient.id}
            </p>
          </div>

          <div className="flex flex-wrap gap-4 text-sm text-slate-600">
            <span>
              <span className="font-medium text-slate-900">
                {counts.appointments}
              </span>{' '}
              appointments
            </span>
            <span>
              <span className="font-medium text-slate-900">
                {counts.notes}
              </span>{' '}
              notes
            </span>
            <span>
              <span className="font-medium text-slate-900">
                {counts.operations}
              </span>{' '}
              operations
            </span>
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <Tabs
          tabs={PATIENT_TABS}
          activeTab={activeTab}
          onChange={onChangeTab}
          labels={patientTabLabels}
          ariaLabel="Patient sections"
        />

        <div className="flex justify-start sm:justify-end">
          {activeTab === 'appointments' && (
            <button
              type="button"
              onClick={onNewAppointment}
              className={primaryButtonClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New appointment
            </button>
          )}

          {activeTab === 'notes' && (
            <button
              type="button"
              onClick={onNewNote}
              className={primaryButtonClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New note
            </button>
          )}

          {activeTab === 'operations' && (
            <button
              type="button"
              onClick={onNewOperation}
              className={primaryButtonClass}
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New operation
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

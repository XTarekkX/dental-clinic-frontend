import { pageTitleClassName } from '../../utils/typeStyles'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus } from 'lucide-react'
import { usePatients } from '../../hooks/usePatients'
import { useDebounce } from '../../hooks/useDebounce'
import { useCreatePatient } from '../../hooks/useCreatePatient'
import { SearchInput } from '../../components/common/SearchInput'
import { Pagination } from '../../components/common/Pagination'
import { Skeleton, SkeletonRows } from '../../components/common/Skeleton'
import { EmptyState } from '../../components/common/EmptyState'
import { ErrorState } from '../../components/common/ErrorState'
import { Modal } from '../../components/common/Modal'
import { PatientForm } from '../../components/forms/PatientForm'
import {
  formatDate,
  formatFullName,
  formatGender,
} from '../../utils/formatters'
import { parsePageParam, setPageParam } from '../../utils/urlParams'
import type { PatientRequest } from '../../types/patient.types'

const PAGE_SIZE = 10

export function PatientsListPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const search = searchParams.get('search') ?? ''
  const page = parsePageParam(searchParams.get('page'))
  const [isCreateOpen, setIsCreateOpen] = useState(false)

  const debouncedSearch = useDebounce(search, 400)

  const { data, isLoading, isError, error, isFetching, refetch } = usePatients({
    page,
    size: PAGE_SIZE,
    search: debouncedSearch,
  })

  const createPatientMutation = useCreatePatient({
    onSuccess: () => {
      setIsCreateOpen(false)
    },
  })

  const patients = useMemo(() => data?.content ?? [], [data])

  const handleSearchChange = (value: string) => {
    setSearchParams(
      (current) => {
        const next = new URLSearchParams(current)
        if (value) next.set('search', value)
        else next.delete('search')
        next.delete('page')
        return next
      },
      { replace: true },
    )
  }

  const handlePageChange = (value: number) => {
    setSearchParams((current) => {
      const next = new URLSearchParams(current)
      setPageParam(next, value)
      return next
    })
  }

  const handleCreatePatient = (values: PatientRequest) => {
    createPatientMutation.mutate(values)
  }

  if (isLoading) {
    return (
      <div className="space-y-6" role="status" aria-label="Loading patients">
        <Skeleton className="h-9 w-64" />
        <div className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <SkeletonRows rows={6} />
        </div>
      </div>
    )
  }

  if (isError) {
    return (
      <div className="p-5">
        <ErrorState
          error={error}
          title="We couldn't load patients"
          onRetry={() => void refetch()}
        />
      </div>
    )
  }

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={pageTitleClassName}>
              Patients
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Search and manage patient records.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" />
            Add patient
          </button>
        </div>

        <section className="overflow-hidden rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-4 py-4 sm:px-5">
            <SearchInput
              value={search}
              onChange={handleSearchChange}
              placeholder="Search"
            />
          </div>

          {isFetching && !isLoading && (
            <div className="border-b border-slate-200 bg-slate-50 px-5 py-2 text-xs text-slate-500">
              Updating results...
            </div>
          )}

          {patients.length === 0 ? (
            <div className="p-5">
              <EmptyState
                title="No patients found"
                description={
                  debouncedSearch
                    ? 'No patients matched your current search.'
                    : 'There are no patient records to display yet.'
                }
                actionLabel={debouncedSearch ? 'Clear search' : 'Add your first patient'}
                onAction={
                  debouncedSearch
                    ? () => handleSearchChange('')
                    : () => setIsCreateOpen(true)
                }
              />
            </div>
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden md:block">
                <div
                  role="table"
                  aria-label="Patients"
                  className="text-left"
                >
                  <div role="rowgroup">
                    <div
                      role="row"
                      className="grid grid-cols-[2fr_1.1fr_1fr_1.2fr_1.5fr] items-center gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-medium text-slate-500"
                    >
                      <div role="columnheader">Name</div>
                      <div role="columnheader">Date of birth</div>
                      <div role="columnheader">Gender</div>
                      <div role="columnheader">Phone</div>
                      <div role="columnheader">Email</div>
                    </div>
                  </div>

                  <div role="rowgroup" className="divide-y divide-slate-100">
                    {patients.map((patient) => (
                      <div
                        key={patient.id}
                        role="row"
                        className="relative grid grid-cols-[2fr_1.1fr_1fr_1.2fr_1.5fr] items-center gap-4 px-5 py-4 transition hover:bg-slate-50"
                      >
                        <div role="cell" className="min-w-0">
                          <Link
                            to={`/patients/${patient.id}`}
                            className="block truncate text-sm font-medium text-slate-900 after:absolute after:inset-0 after:content-['']"
                          >
                            {formatFullName(patient.firstName, patient.lastName)}
                            <span className="block text-xs font-normal text-slate-500">
                              Age {patient.age}
                            </span>
                          </Link>
                        </div>

                        <div role="cell" className="text-sm text-slate-700">
                          {formatDate(patient.dateOfBirth)}
                        </div>

                        <div role="cell" className="text-sm text-slate-700">
                          {formatGender(patient.gender)}
                        </div>

                        <div role="cell" className="truncate text-sm text-slate-700">
                          {patient.phone || '—'}
                        </div>

                        <div role="cell" className="truncate text-sm text-slate-700">
                          {patient.email || '—'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Mobile list */}
              <div className="divide-y divide-slate-100 md:hidden">
                {patients.map((patient) => (
                  <Link
                    key={patient.id}
                    to={`/patients/${patient.id}`}
                    className="block px-4 py-4 transition hover:bg-slate-50"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900">
                        {formatFullName(patient.firstName, patient.lastName)}
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatGender(patient.gender)} · Age {patient.age}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">
                        Born {formatDate(patient.dateOfBirth)}
                      </p>
                    </div>

                    <div className="mt-2 space-y-1 text-sm text-slate-700">
                      {patient.phone && <p>{patient.phone}</p>}
                      {patient.email && <p className="break-all">{patient.email}</p>}
                    </div>
                  </Link>
                ))}
              </div>

              <Pagination
                page={data?.page ?? 0}
                totalPages={data?.totalPages ?? 0}
                totalElements={data?.totalElements ?? 0}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </section>
      </div>

      <Modal
        isOpen={isCreateOpen}
        title="Add new patient"
        onClose={() => {
          if (!createPatientMutation.isPending) {
            setIsCreateOpen(false)
          }
        }}
      >
        <PatientForm
          onSubmit={handleCreatePatient}
          isSubmitting={createPatientMutation.isPending}
        />
      </Modal>
    </>
  )
}
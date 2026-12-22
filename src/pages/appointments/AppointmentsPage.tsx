import { pageTitleClassName } from '../../utils/typeStyles'
import { useMemo, useState } from 'react'
import FullCalendar from '@fullcalendar/react'
import dayGridPlugin from '@fullcalendar/daygrid'
import timeGridPlugin from '@fullcalendar/timegrid'
import interactionPlugin from '@fullcalendar/interaction'
import type {
  DateSelectArg,
  DatesSetArg,
  EventClickArg,
  EventInput,
} from '@fullcalendar/core'
import { Plus } from 'lucide-react'
import { useCalendarAppointments } from '../../hooks/useCalendarAppointments'
import { useCreateAppointment } from '../../hooks/useCreateAppointment'
import { useUpdateAppointmentStatus } from '../../hooks/useUpdateAppointmentStatus'
import { useAppointmentDetail } from '../../hooks/useAppointmentDetail'
import { usePatientOptions } from '../../hooks/usePatientOptions'
import { useUpdateAppointment } from '../../hooks/useUpdateAppointment'
import { useCreateNote } from '../../hooks/useCreateNote'
import { useCreateOperation } from '../../hooks/useCreateOperation'
import { Modal } from '../../components/common/Modal'
import { LoadingSpinner } from '../../components/common/LoadingSpinner'
import { ErrorState } from '../../components/common/ErrorState'
import { AppointmentDetailsModal } from '../../components/common/AppointmentDetailsModal'
import { CalendarAppointmentForm } from '../../components/forms/CalendarAppointmentForm'
import { EditAppointmentForm } from '../../components/forms/EditAppointmentForm'
import { AppointmentNoteForm } from '../../components/forms/AppointmentNoteForm'
import { OperationForm } from '../../components/forms/OperationForm'
import { appointmentStatusColors } from '../../utils/appointmentColors'
import { formatMonthYear } from '../../utils/formatters'
import { renderAppointmentEventContent } from './calendarEvents'
import { AppointmentStatusLegend } from './AppointmentStatusLegend'
import { AppointmentsMonthList } from './AppointmentsMonthList'

function toDateTimeLocal(value: Date) {
  const pad = (num: number) => String(num).padStart(2, '0')
  const year = value.getFullYear()
  const month = pad(value.getMonth() + 1)
  const day = pad(value.getDate())
  const hours = pad(value.getHours())
  const minutes = pad(value.getMinutes())
  return `${year}-${month}-${day}T${hours}:${minutes}`
}

export function AppointmentsPage() {
  const [range, setRange] = useState(() => {
    const now = new Date()
    const start = new Date(now.getFullYear(), now.getMonth(), 1)
    const end = new Date(now.getFullYear(), now.getMonth() + 1, 1)

    return {
      start: start.toISOString(),
      end: end.toISOString(),
    }
  })

  const [visibleTitle, setVisibleTitle] = useState(() =>
    formatMonthYear(new Date()),
  )

  const [isCreateOpen, setIsCreateOpen] = useState(false)
  const [isEditOpen, setIsEditOpen] = useState(false)
  const [isCreateAppointmentNoteOpen, setIsCreateAppointmentNoteOpen] =
    useState(false)
  const [isCreateAppointmentOperationOpen, setIsCreateAppointmentOperationOpen] =
    useState(false)
  const [selectedDateTime, setSelectedDateTime] = useState('')
  const [selectedAppointmentId, setSelectedAppointmentId] =
    useState<number | null>(null)

  const appointmentsQuery = useCalendarAppointments(range)
  const patientsQuery = usePatientOptions()

  const appointmentDetailQuery = useAppointmentDetail(
    selectedAppointmentId,
    selectedAppointmentId !== null,
  )

  const createAppointmentMutation = useCreateAppointment({
    onSuccess: () => {
      setIsCreateOpen(false)
      setSelectedDateTime('')
    },
  })

  const updateStatusMutation = useUpdateAppointmentStatus({
    appointmentId: selectedAppointmentId,
    calendarRange: range,
  })

  const updateAppointmentMutation = useUpdateAppointment({
    appointmentId: selectedAppointmentId,
    calendarRange: range,
    onSuccess: () => {
      setIsEditOpen(false)
    },
  })

  const createNoteMutation = useCreateNote({
    patientId: appointmentDetailQuery.data?.patientId ?? 0,
    onSuccess: () => {
      setIsCreateAppointmentNoteOpen(false)
    },
  })

  const createOperationMutation = useCreateOperation({
    patientId: appointmentDetailQuery.data?.patientId ?? 0,
    onSuccess: () => {
      setIsCreateAppointmentOperationOpen(false)
    },
  })

  const appointments = useMemo(
    () => appointmentsQuery.data ?? [],
    [appointmentsQuery.data],
  )

  const calendarEvents = useMemo<EventInput[]>(() => {
    return appointments.map((appointment) => ({
      id: String(appointment.id),
      title: appointment.patientFullName,
      start: appointment.scheduledAt,
      end: appointment.endsAt,
      backgroundColor: appointmentStatusColors[appointment.status],
      borderColor: appointmentStatusColors[appointment.status],
      textColor: '#111827',
      extendedProps: {
        patientFullName: appointment.patientFullName,
        doctorFullName: appointment.doctorFullName,
        reason: appointment.reason,
        status: appointment.status,
      },
    }))
  }, [appointments])

  const sortedAppointments = useMemo(() => {
    return [...appointments].sort((a, b) => {
      return (
        new Date(a.scheduledAt).getTime() - new Date(b.scheduledAt).getTime()
      )
    })
  }, [appointments])

  const handleDatesSet = (arg: DatesSetArg) => {
    setRange({
      start: arg.start.toISOString(),
      end: arg.end.toISOString(),
    })
    setVisibleTitle(arg.view.title)
  }

  const handleSelect = (arg: DateSelectArg) => {
    setSelectedDateTime(toDateTimeLocal(arg.start))
    setIsCreateOpen(true)
  }

  const handleEventClick = (arg: EventClickArg) => {
    setSelectedAppointmentId(Number(arg.event.id))
  }

  const patients = patientsQuery.data?.content ?? []

  return (
    <>
      <div className="space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className={pageTitleClassName}>
              Calendar
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              View and manage clinic appointments.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              setSelectedDateTime('')
              setIsCreateOpen(true)
            }}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-4 py-3 text-sm font-medium text-white transition hover:bg-brand-700 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New appointment
          </button>
        </div>

        <section className="rounded-lg border border-slate-200 bg-white p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <h2 className="text-base font-medium text-slate-900">
                Appointment calendar
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {visibleTitle}
              </p>
            </div>

            <AppointmentStatusLegend />
          </div>

          {appointmentsQuery.isError && (
            <div className="mb-4">
              <ErrorState
                error={appointmentsQuery.error}
                title="We couldn't load appointments"
                onRetry={() => void appointmentsQuery.refetch()}
              />
            </div>
          )}

          <div className="overflow-hidden rounded-lg border border-slate-200">
            <FullCalendar
              plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
              initialView="dayGridMonth"
              headerToolbar={{
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay',
              }}
              selectable
              selectMirror
              select={handleSelect}
              eventClick={handleEventClick}
              datesSet={handleDatesSet}
              events={calendarEvents}
              eventContent={renderAppointmentEventContent}
              height="auto"
              dayMaxEvents
              nowIndicator
            />
          </div>

          {appointmentsQuery.isFetching && (
            <div className="mt-3 text-xs text-slate-500">
              Updating calendar...
            </div>
          )}
        </section>

        <section className="rounded-lg border border-slate-200 bg-white">
          <div className="border-b border-slate-200 px-5 py-4">
            <h2 className="text-base font-medium text-slate-900">
              All appointments this month
            </h2>
          </div>

          <AppointmentsMonthList
            appointments={sortedAppointments}
            isLoading={appointmentsQuery.isLoading}
            onOpenAppointment={setSelectedAppointmentId}
            onCreateAppointment={() => {
              setSelectedDateTime('')
              setIsCreateOpen(true)
            }}
          />
        </section>
      </div>

      <Modal
        isOpen={isCreateOpen}
        title="Create appointment"
        onClose={() => {
          if (!createAppointmentMutation.isPending) {
            setIsCreateOpen(false)
          }
        }}
      >
        {patientsQuery.isLoading ? (
          <LoadingSpinner />
        ) : (
          <CalendarAppointmentForm
            patients={patients}
            initialScheduledAt={selectedDateTime}
            isSubmitting={createAppointmentMutation.isPending}
            onSubmit={(values) => {
              createAppointmentMutation.mutate({
                patientId: values.patientId,
                scheduledAt: values.scheduledAt,
                durationMinutes: values.durationMinutes,
                reason: values.reason,
              })
            }}
          />
        )}
      </Modal>

      <AppointmentDetailsModal
        isOpen={selectedAppointmentId !== null}
        appointment={appointmentDetailQuery.data}
        isLoading={appointmentDetailQuery.isLoading}
        isSubmitting={updateStatusMutation.isPending}
        onClose={() => {
          setSelectedAppointmentId(null)
          setIsEditOpen(false)
          setIsCreateAppointmentNoteOpen(false)
          setIsCreateAppointmentOperationOpen(false)
        }}
        onEdit={() => setIsEditOpen(true)}
        onAddNote={() => setIsCreateAppointmentNoteOpen(true)}
        onAddOperation={() => setIsCreateAppointmentOperationOpen(true)}
        onChangeStatus={(status) => {
          if (selectedAppointmentId === null) return

          updateStatusMutation.mutate({
            appointmentId: selectedAppointmentId,
            status,
          })
        }}
      />

      <Modal
        isOpen={isEditOpen && Boolean(appointmentDetailQuery.data)}
        title="Edit appointment"
        onClose={() => {
          if (!updateAppointmentMutation.isPending) {
            setIsEditOpen(false)
          }
        }}
      >
        {appointmentDetailQuery.data && (
          <EditAppointmentForm
            appointment={appointmentDetailQuery.data}
            isSubmitting={updateAppointmentMutation.isPending}
            onSubmit={(values) => {
              if (selectedAppointmentId === null) return

              updateAppointmentMutation.mutate({
                appointmentId: selectedAppointmentId,
                payload: {
                  patientId: appointmentDetailQuery.data.patientId,
                  scheduledAt: values.scheduledAt,
                  durationMinutes: values.durationMinutes,
                  reason: values.reason,
                },
              })
            }}
          />
        )}
      </Modal>

      <Modal
        isOpen={
          isCreateAppointmentNoteOpen &&
          selectedAppointmentId !== null &&
          Boolean(appointmentDetailQuery.data)
        }
        title="Add appointment note"
        onClose={() => {
          if (!createNoteMutation.isPending) {
            setIsCreateAppointmentNoteOpen(false)
          }
        }}
      >
        <AppointmentNoteForm
          isSubmitting={createNoteMutation.isPending}
          onSubmit={(content) => {
            if (!appointmentDetailQuery.data) return

            createNoteMutation.mutate({
              patientId: appointmentDetailQuery.data.patientId,
              appointmentId: appointmentDetailQuery.data.id,
              content,
            })
          }}
        />
      </Modal>

      <Modal
        isOpen={
          isCreateAppointmentOperationOpen &&
          selectedAppointmentId !== null &&
          Boolean(appointmentDetailQuery.data)
        }
        title="Add appointment operation"
        onClose={() => {
          if (!createOperationMutation.isPending) {
            setIsCreateAppointmentOperationOpen(false)
          }
        }}
      >
        {appointmentDetailQuery.data && (
          <OperationForm
            patientId={appointmentDetailQuery.data.patientId}
            defaultAppointmentId={appointmentDetailQuery.data.id}
            isSubmitting={createOperationMutation.isPending}
            onSubmit={(values) => {
              createOperationMutation.mutate(values)
            }}
          />
        )}
      </Modal>
    </>
  )
}
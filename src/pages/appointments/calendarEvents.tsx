import type { EventContentArg } from '@fullcalendar/core'
import { appointmentStatusColors } from '../../utils/appointmentColors'
import type { AppointmentStatus } from '../../types/appointment.types'

type EventExtendedProps = {
  patientFullName?: string
  doctorFullName?: string
  status?: AppointmentStatus
}

/**
 * Calendar event body: patient + doctor, with the status colour as a left
 * border so the event stays readable at month and time-grid sizes.
 */
export function renderAppointmentEventContent(eventInfo: EventContentArg) {
  const extended = eventInfo.event.extendedProps as EventExtendedProps

  const status = extended.status ?? 'OPEN'
  const color = appointmentStatusColors[status]
  const isMonthView = eventInfo.view.type === 'dayGridMonth'

  const body = (
    <>
      <div
        className={
          isMonthView
            ? 'calendar-month-event__patient'
            : 'calendar-time-event__patient'
        }
      >
        {extended.patientFullName || eventInfo.event.title}
      </div>
      <div
        className={
          isMonthView
            ? 'calendar-month-event__doctor'
            : 'calendar-time-event__doctor'
        }
      >
        {extended.doctorFullName || 'Doctor'}
      </div>
    </>
  )

  if (isMonthView) {
    return (
      <div className="calendar-month-event" style={{ borderLeft: `4px solid ${color}` }}>
        {body}
      </div>
    )
  }

  return <div className="calendar-time-event">{body}</div>
}

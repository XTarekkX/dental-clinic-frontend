/**
 * Date helpers for the date filters (guideline: dates belong to Alexandria,
 * EG).
 *
 * `new Date(...).toISOString()` converts to UTC, and in Africa/Cairo (UTC+2)
 * local midnight lands on the previous day — so "1st of the month" came back
 * as the 30th of the previous one. These helpers format in the clinic's
 * timezone instead of UTC.
 */

const CAIRO_TIME_ZONE = 'Africa/Cairo'

const cairoParts = (date = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: CAIRO_TIME_ZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(date)

  const part = (type: 'year' | 'month' | 'day') =>
    parts.find((item) => item.type === type)?.value ?? ''

  return { year: part('year'), month: part('month'), day: part('day') }
}

/** Today's date in Alexandria, formatted `YYYY-MM-DD`. */
export const getToday = () => {
  const { year, month, day } = cairoParts()
  return `${year}-${month}-${day}`
}

/** First day of the current month in Alexandria, formatted `YYYY-MM-DD`. */
export const getMonthStart = () => {
  const { year, month } = cairoParts()
  return `${year}-${month}-01`
}

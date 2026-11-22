
export const LIMITS = {
  TRIP_NAME_MIN: 2,
  TRIP_NAME_MAX: 64,
  THEME_MAX: 500,
  MAX_TRIP_DAYS: 60,
  MAX_ADVANCE_DAYS: 730,
  MAX_TRIP_MEMBERS: 30,
  ACTIVITY_TITLE_MAX: 32,
  ACTIVITY_DESC_MAX: 1000,
  PLACE_NAME_MAX: 200,
  MESSAGE_MAX: 500,
} as const

// Today's date as "YYYY-MM-DD"
export function getToday() {
    return new Date().toISOString().slice(0, 10)
}

export function isTripOver(endDate: string) {
    return endDate.slice(0, 10) < getToday()
}

export function getTripStatus(startDate: string, endDate: string) {
    const today = getToday()
    if (today < startDate.slice(0, 10)) return "Upcoming"
    if (today > endDate.slice(0, 10)) return "Completed"
    return "In progress"
}

const pad = (n: number) => String(n).padStart(2, "0")

export const toISO = (d: Date) =>
  `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const todayISO = () => toISO(new Date())

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

export const dayDiff = (a: string, b: string) =>
  Math.round(
    (new Date(`${b}T00:00:00`).getTime() - new Date(`${a}T00:00:00`).getTime()) / 86400000
  )

// Returns an error message, or null if the name is fine
export function validateTripName(raw: string): string | null {
  const n = raw.trim()
  if (n.length < LIMITS.TRIP_NAME_MIN)
    return `Trip name must be at least ${LIMITS.TRIP_NAME_MIN} characters`
  if (n.length > LIMITS.TRIP_NAME_MAX)
    return `Trip name is too long (max ${LIMITS.TRIP_NAME_MAX})`
  return null
}

// Returns an error message, or null if the dates are fine.
// When EDITING an existing trip, pass `original` so unchanged dates are not rejected.
export function validateTripDates(
  start: string,
  end: string,
  original?: { start: string; end: string }
): string | null {
  if (!start || !end) return "Start and end dates are required"
  if (!DATE_RE.test(start) || !DATE_RE.test(end)) return "Enter a valid date"
  if (end < start) return "End date can't be before start date"

  const today = todayISO()
  if (!original || start !== original.start) {
    if (start < today) return "Start date can't be in the past"
    if (dayDiff(today, start) > LIMITS.MAX_ADVANCE_DAYS)
      return "Start date is too far ahead (max 2 years)"
  }
  if (original && end !== original.end && end < today)
    return "End date can't be in the past"
  if (dayDiff(start, end) + 1 > LIMITS.MAX_TRIP_DAYS)
    return `A trip can't be longer than ${LIMITS.MAX_TRIP_DAYS} days`
  return null
}

export const isDayReached = (startDate: string, dayNumber: number) => {
  const d = new Date(`${startDate.slice(0, 10)}T00:00:00`)
  d.setDate(d.getDate() + dayNumber - 1)
  return toISO(d) <= todayISO()
}
import type { EventInput } from './catalog'

export const timeZone = 'Europe/Lisbon'
const localClock = new Intl.DateTimeFormat('en-CA', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hourCycle: 'h23', hour: '2-digit', minute: '2-digit'
})

export function localNow(date = new Date()) {
  const fields = Object.fromEntries(localClock.formatToParts(date).map(piece => [piece.type, piece.value]))

  return `${fields.year}-${fields.month}-${fields.day}T${fields.hour}:${fields.minute}`
}

export const dayOf = (date: string) => date.slice(0, 10)
export const timeOf = (date: string) => date.slice(11, 16)
const asCivil = (date: string) => new Date(`${date.length === 10 ? date + 'T00:00' : date}:00Z`)

export function addMinutes(date: string, minutes: number) {
  const civil = asCivil(date)
  civil.setUTCMinutes(civil.getUTCMinutes() + minutes)

  return civil.toISOString().slice(0, 16)
}

export const addDays = (date: string, days: number) => addMinutes(date, days * 1440)
const lisbonOffsets = [0, 60]

function lisbonInstants(date: string) {
  const wallTime = asCivil(date).getTime()

  return lisbonOffsets.map(offset => wallTime - offset * 60000)
    .filter(instant => localNow(new Date(instant)) === date)
}

export function addElapsedMinutes(date: string, minutes: number) {
  const [instant] = lisbonInstants(date)
  if (!Number.isFinite(instant)) return addMinutes(date, minutes)

  return localNow(new Date(instant + minutes * 60000))
}

export const eventEnd = (event: EventInput) => addElapsedMinutes(event.start, event.duration)
export const hasEnded = (event: EventInput, now: string) => eventEnd(event) <= now
export const weekday = (date: string) => asCivil(date).getUTCDay()

export function displayDay(date: string, format: 'short' | 'long' | 'month' | 'number' | 'date' = 'short') {
  const options: Record<typeof format, Intl.DateTimeFormatOptions> = {
    short: { weekday: 'short', day: 'numeric', month: 'short' },
    long: { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' },
    date: { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' },
    month: { month: 'short' }, number: { day: 'numeric' }
  }

  return asCivil(date).toLocaleDateString('en-US', { ...options[format], timeZone: 'UTC' })
}

export function clock(date: string) {
  const hour = Number(date.slice(11, 13))
  const minutes = date.slice(14, 16)

  return `${hour % 12 || 12}:${minutes} ${hour >= 12 ? 'PM' : 'AM'}`
}

export function timeRange(event: EventInput) {
  const end = eventEnd(event)
  const nextDay = dayOf(end) !== dayOf(event.start) ? ' next day' : ''

  return `${clock(event.start)} – ${clock(end)}${nextDay} · Lisbon time`
}

export function relativeDay(start: string, now: string) {
  if (dayOf(start) === dayOf(now)) return 'Today'
  if (dayOf(start) === dayOf(addDays(now, 1))) return 'Tomorrow'

  return displayDay(start)
}

export function displayDate(start: string) {
  return `${displayDay(start)} · ${clock(start)}`
}

export function validDate(date: string) {
  if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d$/.test(date) || date >= '9999') return false
  const parsed = asCivil(date)
  if (!Number.isFinite(parsed.getTime())) return false

  return parsed.toISOString().slice(0, 16) === date
}

export function validSchedule(event: EventInput) {
  if (!validDate(event.start) || lisbonInstants(event.start).length !== 1) return false

  return lisbonInstants(eventEnd(event)).length === 1
}

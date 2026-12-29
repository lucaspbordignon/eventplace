import type { Listing } from './catalog'
import { eventEnd, timeZone } from './time'

function calendarText(value: string) {
  return value.replaceAll('\\', '\\\\').replaceAll(',', '\\,').replaceAll(';', '\\;').replace(/\r?\n|\r/g, '\\n')
}

const compact = (date: string) => `${date.replace(/[-:]/g, '')}00`

const lisbon = [
  'BEGIN:VTIMEZONE', `TZID:${timeZone}`,
  'BEGIN:DAYLIGHT', 'DTSTART:20000326T010000', 'TZOFFSETFROM:+0000', 'TZOFFSETTO:+0100',
  'RRULE:FREQ=YEARLY;BYMONTH=3;BYDAY=-1SU', 'END:DAYLIGHT',
  'BEGIN:STANDARD', 'DTSTART:20001029T020000', 'TZOFFSETFROM:+0100', 'TZOFFSETTO:+0000',
  'RRULE:FREQ=YEARLY;BYMONTH=10;BYDAY=-1SU', 'END:STANDARD',
  'END:VTIMEZONE'
]

function fold(line: string) {
  const encoder = new TextEncoder()
  let result = ''
  let length = 0

  for (const character of line) {
    const bytes = encoder.encode(character).length
    if (length + bytes > 75) {
      result += '\r\n '
      length = 1
    }
    result += character
    length += bytes
  }

  return result
}

export function calendarFile(event: Listing) {
  const stamp = new Date().toISOString().slice(0, 19).replace(/[-:]/g, '')
  return [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Eventplace//Local//EN', ...lisbon,
    'BEGIN:VEVENT', `UID:${event.id}@eventplace.local`, `DTSTAMP:${stamp}Z`,
    `DTSTART;TZID=${timeZone}:${compact(event.start)}`, `DTEND;TZID=${timeZone}:${compact(eventEnd(event))}`,
    `SUMMARY:${calendarText(event.title)}`, `LOCATION:${calendarText(event.venue + ', ' + event.city)}`,
    `SEQUENCE:${event.revision}`, `STATUS:${event.state === 'cancelled' ? 'CANCELLED' : 'CONFIRMED'}`,
    'END:VEVENT', 'END:VCALENDAR', ''
  ].map(fold).join('\r\n')
}

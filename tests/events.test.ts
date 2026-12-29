import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import {
  blockCommand, browse, calendarAction, calendarFile, canSave, collection, dayOf, discover, editableEvent, editorSource, endEventPrompt, eventEnd,
  guestCommand, matchingDates, periodLabel, recommend, resetPreferences, shareable, timeRange, withdrawalCommand
} from '@eventplace/core'
import { execute } from '@eventplace/core/server'

import { creation, filter, find, fixture, now, publicInput } from './fixtures'

test('a host publishes a series, each date has a distinct identity and cancellation', () => {
  const { view, send } = fixture()
  const { eventId } = send('afterglow', { ...creation, dates: 4 })
  const series = browse(view('maya'), { ...filter, query: 'chess' }).results
  assert.equal(series.length, 4)
  assert.equal(series[0].id, eventId)
  assert.equal(series[3].start, '2027-01-14T18:00')
  send('afterglow', { type: 'cancel', eventId: eventId!, revision: 1 })
  assert.equal(discover(view('leo'), { ...filter, query: 'chess' }).length, 3)
  assert.equal(view('leo').notices.length, 1)
})

test('cancellation counts current recipients and rejects confirmation from before an edit', () => {
  const { view, send, join, leave } = fixture()
  const eventId = send('maya', creation).eventId!
  const current = () => find(view('maya'), eventId)
  assert.match(endEventPrompt(current()).notice, /no guests to notify/)
  join('leo', eventId)
  assert.match(endEventPrompt(current()).notice, /notify 1 guest in/)
  join('nia', eventId)
  assert.match(endEventPrompt(current()).notice, /notify 2 guests in/)

  send('maya', { type: 'edit', eventId, revision: 1, input: { ...publicInput, title: 'Evening chess' } })
  const before = view('nia').notices.length
  assert.throws(() => send('maya', { type: 'cancel', eventId, revision: 1 }), /changed/)
  assert.equal(current().state, 'published')
  assert.equal(view('nia').notices.length, before)
  leave('leo', eventId)
  assert.match(endEventPrompt(current()).notice, /notify 1 guest in/)
})

test('join retries keep one seat, leaving promotes the oldest waiter, guest list is host-only', () => {
  const { view, send, join, leave } = fixture()
  const { eventId: id } = send('afterglow', creation)
  const eventId = id!
  join('leo', eventId)
  join('leo', eventId)
  join('maya', eventId)
  join('nia', eventId)
  assert.equal(find(view('afterglow'), eventId).guests.length, 3)
  assert.deepEqual(find(view('maya'), eventId).guests, [])
  assert.equal(find(view('maya'), eventId).status, 'waiting')
  leave('leo', eventId)
  assert.equal(find(view('maya'), eventId).status, 'going')
  assert.equal(find(view('nia'), eventId).status, 'waiting')
  assert.equal(view('maya').notices.filter(item => item.eventId === eventId).length, 1)
  assert.ok(!collection(view('leo'), 'plans').some(item => item.id === eventId))
})

test('withdrawal confirms the specific action and cannot give up the same place twice', () => {
  const { join, leave } = fixture()

  join('maya', 'paint-club')
  assert.equal(leave('maya', 'paint-club').message, 'You’ve left the waitlist.')
  assert.throws(() => leave('maya', 'paint-club'), /no longer on this list/)
  assert.equal(leave('maya', 'jazz').message, 'You’ve left this event.')
  join('maya', 'birthday-picnic')
  assert.equal(leave('maya', 'birthday-picnic').message, 'Request withdrawn.')
  assert.equal(fixture().leave('maya', 'birthday-picnic').message, 'Invitation declined.')
})

test('old waitlist actions cannot remove a promoted guest or advance the next person', () => {
  const { view, send, join, leave, state } = fixture()
  const eventId = send('rally', creation).eventId!
  for (const id of ['leo', 'maya', 'nia']) join(id, eventId)
  const withdraw = withdrawalCommand(find(view('maya'), eventId))
  const remove = guestCommand(find(view('rally'), eventId), 'maya', 'remove')

  leave('leo', eventId)
  const promoted = structuredClone(state)
  assert.throws(() => send('maya', withdraw), /RSVP changed/)
  assert.throws(() => send('rally', remove), /RSVP changed/)
  assert.deepEqual(state, promoted)
  assert.equal(find(view('maya'), eventId).status, 'going')
  assert.equal(find(view('nia'), eventId).status, 'waiting')

  leave('maya', eventId)
  assert.equal(find(view('nia'), eventId).status, 'going')
})

test('confirmation applies only to the original date and registration, even after rejoining', () => {
  const { send, view, join, leave } = fixture()
  const eventId = send('rally', creation).eventId!
  join('maya', eventId)
  const withdraw = withdrawalCommand(find(view('maya'), eventId))
  const remove = guestCommand(find(view('rally'), eventId), 'maya', 'remove')
  leave('maya', eventId)
  join('maya', eventId)
  assert.throws(() => send('maya', withdraw), /RSVP changed/)
  assert.throws(() => send('rally', remove), /RSVP changed/)

  const current = withdrawalCommand(find(view('maya'), eventId))
  send('rally', { type: 'edit', eventId, revision: 1, input: { ...publicInput, venue: 'New court' } })
  assert.throws(() => send('maya', current), /event changed/)
  assert.equal(find(view('maya'), eventId).status, 'going')
  assert.equal(leave('maya', eventId).message, 'You’ve left this event.')
})

test('check-in and undo only apply to the registration and attendance the host saw', () => {
  const { send, view, join, leave } = fixture()
  const eventId = 'jazz'
  const action = (name: 'check-in' | 'undo') => guestCommand(find(view('afterglow'), eventId), 'maya', name)
  const stale = action('check-in')
  leave('maya', eventId)
  join('maya', eventId)
  assert.throws(() => send('afterglow', stale), /RSVP changed/)
  assert.equal(find(view('maya'), eventId).checkedIn, false)

  const withdraw = withdrawalCommand(find(view('maya'), eventId))
  send('afterglow', action('check-in'))
  assert.throws(() => send('maya', withdraw), /RSVP changed/)
  const undo = action('undo')
  send('afterglow', undo)
  send('afterglow', action('check-in'))
  assert.throws(() => send('afterglow', undo), /RSVP changed/)
  assert.equal(find(view('maya'), eventId).checkedIn, true)
})

test('owner checks, stale saves, capacity and cancellation govern writes', () => {
  const { view, send, join } = fixture()
  const eventId = 'tennis-tonic'
  const input = editableEvent(find(view('rally'), eventId))
  const edit = { type: 'edit' as const, eventId, input, revision: 1 }
  assert.throws(() => send('maya', edit), /host/)
  assert.throws(() => send('rally', { ...edit, input: { ...input, capacity: 1 } }), /Capacity/)
  send('rally', edit)
  assert.throws(() => send('rally', edit), /changed/)
  join('maya', eventId)
  send('rally', { type: 'cancel', eventId, revision: 2 })
  assert.throws(() => join('nia', eventId), /closed/)
  assert.throws(() => send('rally', { type: 'cancel', eventId, revision: 2 }), /changed/)
  assert.equal(view('maya').notices.filter(row => row.eventId === eventId).length, 1)
  assert.equal(find(view('maya'), eventId).state, 'cancelled')
})

test('discovery respects city, dates, availability, quiet saves, blocks and spelling', () => {
  const { view, send } = fixture()
  const session = view('maya')
  const all = discover(session, filter)
  assert.ok(all.every(item => item.start > now && item.city === 'Lisbon'))
  assert.equal(browse(session, filter).spotlight[0].id, 'sunset-sessions')
  assert.ok(discover(session, { ...filter, query: 'graca' }).some(item => item.id === 'clay-coffee'))
  assert.ok(!discover(session, { ...filter, available: true }).some(event => event.full))
  assert.ok(discover(session, { ...filter, period: 'This weekend' }).every(item => ['26', '27'].includes(item.start.slice(8, 10))))
  assert.equal(recommend(session, find(session, 'tennis-tonic'))[0].hostId, 'green')
  send('maya', { type: 'save', eventId: 'tennis-tonic', active: true })
  assert.deepEqual(view('leo').me.saved, [])
  send('maya', blockCommand(view('maya').me, 'rally'))
  assert.ok(!discover(view('maya'), filter).some(item => item.hostId === 'rally'))
})

test('search finds local organizers between dates and respects blocks, locations and event filters', () => {
  const { view, send } = fixture()
  const ids = (query: string) => browse(view('maya'), { ...filter, query }).hosts.map(host => host.id)
  const session = view('maya')
  assert.deepEqual(ids(''), [])
  assert.deepEqual(ids('  àfterGLOW  '), ['afterglow'])
  assert.deepEqual(ids('kiln'), ['atelier'])
  assert.deepEqual(ids('tennis'), ['rally', 'green', 'west'])
  assert.deepEqual(ids('Clube Norte'), [])
  assert.deepEqual(ids('Nia Ramos'), [])
  assert.deepEqual(ids('Birthday Picnic'), [])
  assert.deepEqual(ids('Afterglow Turns Three'), [])
  assert.deepEqual(browse(session, { ...filter, query: 'kiln', free: true }).hosts, [])
  assert.deepEqual(browse(session, { ...filter, query: 'afterglow', category: 'Sports' }).hosts, [])

  send('maya', blockCommand(view('maya').me, 'afterglow'))
  assert.deepEqual(ids('afterglow'), [])
  assert.deepEqual(ids('small stages'), [])
})

test('available days follow the other filters and never include a private plan or draft', () => {
  const { view, send } = fixture()
  const input = { ...publicInput, privacy: 'private', start: '2027-02-12T10:00' } as const
  send('leo', { ...creation, input, invitees: ['maya'] })
  send('maya', { ...creation, draft: true, input: { ...publicInput, start: '2027-02-13T10:00' } })
  const session = view('maya')
  const selection = { ...filter, period: { day: '2026-12-27' } }
  const dates = matchingDates(session, selection)
  assert.deepEqual(dates.map(item => item.day), Array.from(new Set(discover(session, filter).map(item => dayOf(item.start)))).sort())
  assert.equal(dates.filter(item => item.selected).length, 1)
  assert.equal(periodLabel(selection.period), 'Sun, Dec 27')
  assert.deepEqual(discover(session, selection).map(item => item.id), ['green-line', 'jazz'])
  assert.deepEqual(matchingDates(session, { ...selection, category: 'Music', free: true }).map(item => item.day), ['2026-12-26'])
  assert.deepEqual(resetPreferences({ ...selection, available: true, free: true }), selection)
})

test('rotating a spotlight keeps every other match on screen, with no duplicates', () => {
  const { view } = fixture()
  const session = view('maya')
  const { spotlight } = browse(session, filter)
  for (const item of spotlight) {
    const { cards, index, results } = browse(session, filter, item.id)
    assert.equal(spotlight[index].id, item.id)
    assert.equal(cards.length + 1, results.length)
    assert.ok(!cards.some(card => card.id === item.id))
  }
})

test('another night offers different dates, one per host, skipping full and already joined events', () => {
  const { view, send } = fixture()
  send('maya', { ...creation, dates: 3 })
  const session = view('maya')
  const origin = find(session, 'tennis-tonic')
  const options = recommend(session, origin)
  assert.equal(options.length, 4)
  assert.equal(new Set(options.map(event => event.hostId)).size, options.length)
  assert.ok(options.every(event => dayOf(event.start) !== dayOf(origin.start)))
  assert.ok(options.every(event => !event.full && event.hostId !== 'maya' && event.status === 'none'))
})

test('invalid civil dates, unexpected fields and past events are rejected; calendar text is escaped', () => {
  const { state, view } = fixture()
  for (const start of ['2027-02-29T12:00', '2026-11-03T18:00', '2026-12-25T49:00']) {
    assert.throws(() => execute(state, 'maya', { ...creation, input: { ...publicInput, start } }, now))
  }
  assert.throws(() => execute(state, 'maya', { ...creation, hostId: 'rally' }, now))
  const event = find(view('maya'), 'jazz')
  const file = calendarFile({ ...event, title: 'Jazz\r\nNight, out' })
  assert.match(file, /SUMMARY:Jazz\\nNight\\, out/)
  assert.match(file, /DTSTART;TZID=Europe\/Lisbon:20261227T200000/)
})

test('daylight saving changes preserve event duration and weekly Lisbon start times', () => {
  const { send, view } = fixture()
  const input = { ...publicInput, start: '2027-03-28T00:30', duration: 120 }
  assert.equal(eventEnd(input), '2027-03-28T03:30')
  assert.equal(eventEnd({ ...input, start: '2027-10-31T00:30', duration: 180 }), '2027-10-31T02:30')
  assert.match(timeRange({ ...input, start: '2027-03-27T23:45' }), /2:45 AM next day/)

  send('rally', { ...creation, input, dates: 2 })
  const matches = discover(view('maya'), { ...filter, query: 'chess' })
  assert.deepEqual(matches.map(item => item.start), ['2027-03-28T00:30', '2027-04-04T00:30'])
})

test('skipped or repeated times on any date stop publication before guests are notified', () => {
  const { send, view } = fixture()
  const before = view('leo')
  for (const start of ['2027-03-28T01:30', '2027-10-31T01:30', '2027-03-21T01:30', '2027-10-30T23:30']) {
    const input = { ...publicInput, start, duration: 120 }
    assert.throws(() => send('afterglow', { ...creation, input, dates: 2 }), /clocks change/)
  }
  assert.deepEqual(view('leo'), before)
})

test('calendar files fold long UTF-8 lines, keep the event ID and advance the cancellation revision', () => {
  const { view, send } = fixture()
  const title = 'Festa à noite 🌙'.repeat(4)
  const eventId = send('rally', { ...creation, input: { ...publicInput, title } }).eventId!
  const event = find(view('maya'), eventId)
  const file = calendarFile(event)
  assert.ok(file.split('\r\n').every(line => Buffer.byteLength(line) <= 75))
  assert.ok(file.replaceAll('\r\n ', '').includes(`SUMMARY:${title}`))
  assert.ok(file.includes('BEGIN:VTIMEZONE\r\nTZID:Europe/Lisbon'))
  assert.equal(calendarAction(event, now), 'Add to calendar')
  assert.equal(calendarAction({ ...event, privacy: 'private' }, now), '')

  send('rally', { type: 'cancel', eventId, revision: 1 })
  const cancelled = find(view('maya'), eventId)
  assert.equal(calendarAction(cancelled, now), 'Download cancellation')
  assert.equal(calendarAction(cancelled, eventEnd(cancelled)), '')
  assert.ok(calendarFile(cancelled).includes(`UID:${eventId}@eventplace.local`))
  assert.match(calendarFile(cancelled), /SEQUENCE:2\r\nSTATUS:CANCELLED/)
})

test('missing, mixed, expired and cancelled links cannot fall back to a public event form', () => {
  const { view, send } = fixture()
  const guest = view('maya')
  const event = find(guest, 'jazz')
  assert.deepEqual(editorSource(guest, {}), {})
  assert.deepEqual(editorSource(guest, { meet: 'jazz' }), { companion: event })
  for (const meet of ['', 'missing', 'birthday', 'last-set']) assert.equal(editorSource(guest, { meet }), undefined)
  assert.equal(editorSource(guest, { edit: 'jazz' }), undefined)
  assert.equal(editorSource(guest, { duplicate: 'jazz' }), undefined)
  assert.equal(editorSource(guest, { meet: 'jazz', duplicate: 'jazz' }), undefined)
  send('afterglow', { type: 'cancel', eventId: event.id, revision: 1 })
  assert.equal(editorSource(view('maya'), { meet: 'jazz' }), undefined)
  assert.equal(editorSource(view('afterglow'), { edit: 'jazz' }), undefined)
  assert.ok(editorSource(view('afterglow'), { duplicate: 'jazz' }))
})

test('ended and cancelled events close sharing and new saves but allow removing prior saves', () => {
  const { view, send } = fixture()
  send('afterglow', { type: 'cancel', eventId: 'jazz', revision: 1 })
  const session = view('maya')
  const cancelled = find(session, 'jazz')
  const ended = find(session, 'last-set')
  assert.ok(canSave(cancelled, session))
  send('maya', { type: 'save', eventId: 'jazz', active: false })

  for (const event of [cancelled, ended]) {
    assert.ok(!shareable(event, session.now))
    assert.ok(!canSave(event, view('maya')))
    assert.throws(() => send('maya', { type: 'save', eventId: event.id, active: true }))
  }
})

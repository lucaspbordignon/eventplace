import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import {
  blockCommand, calendarFile, companionPlan, editableEvent, eventEnd, guestCommand, guestListField,
  offlineSession, publicLink, sharingCommand, withPrivacy, type Command, type GuestListAudience, type Listing
} from '@eventplace/core'
import { execute, project, publicListings, visitorPreview } from '@eventplace/core/server'

import { creation, find, fixture, now, publicInput } from './fixtures'

const surf = 'first-wave'
const visible = { ...publicInput, guestListAudience: 'everyone' as const }
const privateInput = { ...publicInput, privacy: 'private' as const, guestListAudience: 'confirmed' as const }

function audience(event: Listing, guestListAudience: GuestListAudience) {
  const input = { ...editableEvent(event), guestListAudience }

  return { type: 'edit', eventId: event.id, revision: event.revision, input } satisfies Command
}

function optIn(eventId: string) {
  return { type: 'shareRsvp', eventId, active: true, revision: 1, sharingRevision: 1 } satisfies Command
}

test('new events, legacy records, existing registrations and companion plans start host only', () => {
  const { view, send, join } = fixture()
  const input = { ...publicInput }
  delete input.guestListAudience
  const eventId = send('rally', { ...creation, input }).eventId!
  join('maya', eventId)

  assert.equal(publicInput.guestListAudience, 'host')
  assert.equal(companionPlan(find(view('maya'), surf), now).guestListAudience, 'host')
  for (const id of ['jazz', eventId]) {
    const event = find(view('maya'), id)
    assert.equal(event.guestListAudience, 'host')
    assert.equal(event.goingList, undefined)
    assert.throws(() => send('maya', optIn(id)), /unavailable/)
  }
  send('rally', audience(find(view('rally'), eventId), 'everyone'))
  assert.deepEqual(find(view('leo'), eventId).goingList, { ids: [] })
})

test('only opted-in profiles appear on Eventplace; rosters, sharing and public previews stay separate', () => {
  const { view, state } = fixture()
  const maya = view('maya')
  const event = find(maya, surf)
  assert.deepEqual(event.goingList, { ids: ['ines', 'rosa', 'theo'] })
  assert.deepEqual(event.guests, [])
  assert.deepEqual(find(view('tide'), surf).guests.map(guest => guest.id), ['rosa', 'ines', 'alex', 'theo'])
  for (const actor of ['tide', 'team', 'afterglow']) {
    assert.equal(find(view(actor), surf).goingList, undefined)
    assert.ok(!JSON.stringify(view(actor)).includes('rsvpSharing'))
  }

  assert.equal(find(visitorPreview(state, 'rosa', now), surf).goingList, undefined)
  assert.ok(!JSON.stringify(publicListings(state)).includes('goingList'))
  assert.deepEqual(publicLink(event, maya), publicLink(find(view('rosa'), surf), view('rosa')))
  assert.doesNotMatch(calendarFile(event), /Inês Pinto|Rosa Serra|Theo Reis|ATTENDEE/)
})

test('confirmed guests can look without sharing, opt out without leaving and keep check-in independent', () => {
  const { view, send, join } = fixture()
  const eventId = send('rally', { ...creation, input: { ...visible, capacity: 2 } }).eventId!
  const host = () => find(view('rally'), eventId)
  const maya = () => find(view('maya'), eventId)
  join('maya', eventId)
  assert.deepEqual(maya().goingList, { ids: [], sharingRevision: 1 })
  const checkIn = guestCommand(host(), 'maya', 'check-in')
  send('maya', sharingCommand(maya(), true))
  send('rally', checkIn)

  assert.deepEqual(find(view('leo'), eventId).goingList, { ids: ['maya'] })
  const checked = structuredClone(host().guests)
  send('maya', sharingCommand(maya(), false))
  assert.deepEqual(host().guests, checked)
  assert.equal(maya().checkedIn, true)
  assert.equal(maya().status, 'going')
  assert.deepEqual(find(view('leo'), eventId).goingList, { ids: [] })
})

test('invite-only events exclude everyone in the editor and reject wider visibility on creation and edit', () => {
  const { send, view, state } = fixture()
  const input = withPrivacy(visible, 'private')
  assert.equal(input.guestListAudience, 'host')
  assert.deepEqual(guestListField(input).options.map(item => item.value), ['host', 'confirmed'])
  const eventId = send('nia', { ...creation, input }).eventId!
  const edit = audience(find(view('nia'), eventId), 'everyone')
  const before = structuredClone(state)

  assert.throws(() => send('nia', { ...creation, input: edit.input }), /guestListAudience/)
  assert.throws(() => send('nia', edit), /guestListAudience/)
  assert.throws(() => send('nia', { ...edit, input: visible }), /audience/)
  assert.deepEqual(state, before)
})

test('private names require approval and a place, including guests promoted from a waitlist', () => {
  const { send, view, join, leave } = fixture()
  const invitees = ['maya', 'leo', 'nia']
  const eventId = send('rally', { ...creation, invitees, input: { ...privateInput, capacity: 2 } }).eventId!
  const see = (id: string) => find(view(id), eventId)
  const approve = (id: string) => send('rally', guestCommand(see('rally'), id, 'approve'))
  join('maya', eventId)
  approve('maya')
  send('maya', optIn(eventId))
  assert.equal(see('leo').goingList, undefined)
  join('leo', eventId)
  assert.equal(see('leo').goingList, undefined)
  assert.throws(() => send('leo', optIn(eventId)), /unavailable/)
  approve('leo')
  assert.deepEqual(see('leo').goingList, { ids: ['maya'], sharingRevision: 1 })
  join('nia', eventId)
  approve('nia')
  assert.equal(see('nia').status, 'waiting')
  assert.equal(see('nia').goingList, undefined)
  assert.throws(() => send('nia', optIn(eventId)), /unavailable/)
  leave('leo', eventId)
  assert.deepEqual(see('nia').goingList, { ids: ['maya'], sharingRevision: 1 })
  assert.deepEqual(see('maya').goingList?.ids, ['maya'])
})

test('private removal revokes consent across a new invitation and approval', () => {
  const { send, view, join } = fixture()
  const eventId = send('nia', { ...creation, input: privateInput, invitees: ['leo'] }).eventId!
  const manage = (action: 'invite' | 'approve' | 'remove') =>
    send('nia', guestCommand(find(view('nia'), eventId), 'leo', action))
  join('leo', eventId)
  manage('approve')
  send('leo', optIn(eventId))
  manage('remove')
  assert.ok(!view('leo').events.some(event => event.id === eventId))
  assert.throws(() => send('leo', optIn(eventId)), /unavailable/)

  manage('invite')
  join('leo', eventId)
  manage('approve')
  assert.deepEqual(find(view('leo'), eventId).goingList?.ids, [])
  assert.throws(() => send('leo', optIn(eventId)), /visibility changed/)
})

test('public waiters can see the same shared names as visitors but cannot share before promotion', () => {
  const { view, send, join, leave } = fixture()
  const eventId = send('rally', { ...creation, input: visible }).eventId!
  join('maya', eventId)
  send('maya', optIn(eventId))
  join('leo', eventId)
  assert.deepEqual(find(view('leo'), eventId).goingList, { ids: ['maya'] })
  assert.throws(() => send('leo', optIn(eventId)), /unavailable/)
  leave('maya', eventId)
  assert.deepEqual(find(view('leo'), eventId).goingList, { ids: [], sharingRevision: 1 })
  send('leo', optIn(eventId))
  send('rally', guestCommand(find(view('rally'), eventId), 'leo', 'remove'))
  assert.equal(find(view('leo'), eventId).goingList, undefined)
  assert.deepEqual(find(view('maya'), eventId).goingList, { ids: [] })
})

test('stale opt-ins fail after hiding or rejoining, including a formerly unshared registration', () => {
  const { view, send, join, leave } = fixture()
  const maya = () => find(view('maya'), surf)
  join('maya', surf)
  const first = sharingCommand(maya(), true)
  leave('maya', surf)
  join('maya', surf)
  assert.throws(() => send('maya', first), /visibility changed/)

  const second = sharingCommand(maya(), true)
  send('maya', second)
  send('maya', sharingCommand(maya(), false))
  assert.throws(() => send('maya', second), /visibility changed/)
  send('maya', sharingCommand(maya(), true))
  leave('maya', surf)
  join('maya', surf)
  assert.ok(!maya().goingList?.ids.includes('maya'))
})

test('guests cannot opt in anyone else or send unversioned visibility commands', () => {
  const { state, send, join } = fixture()
  join('maya', surf)
  const before = structuredClone(state)
  const share = optIn(surf)
  assert.throws(() => execute(state, 'maya', { ...share, personId: 'leo' }, now))
  assert.throws(() => execute(state, 'maya', { ...share, sharingRevision: 0 }, now))
  assert.throws(() => execute(state, 'maya', { type: 'shareRsvp', eventId: surf, active: true }, now))
  assert.throws(() => execute(state, 'maya', { type: 'rsvp', eventId: surf, active: true, share: true }, now))
  for (const actor of ['leo', 'tide', 'team', 'afterglow']) assert.throws(() => send(actor, share))
  assert.deepEqual(state, before)
})

test('peer blocks hide shared names both ways; blocking a host revokes sharing until a fresh opt-in', () => {
  const { view, send } = fixture()
  const shared = (id: string) => find(view(id), surf).goingList?.ids
  send('rosa', blockCommand(view('rosa').me, 'ines'))
  assert.deepEqual(shared('rosa'), ['rosa', 'theo'])
  assert.deepEqual(shared('ines'), ['ines', 'theo'])
  assert.deepEqual(shared('maya'), ['ines', 'rosa', 'theo'])

  const stale = sharingCommand(find(view('rosa'), surf), true)
  send('tide', blockCommand(view('tide').me, 'rosa'))
  assert.equal(shared('rosa'), undefined)
  assert.deepEqual(shared('maya'), ['ines', 'theo'])
  assert.throws(() => send('rosa', stale), /unavailable/)
  send('tide', blockCommand(view('tide').me, 'rosa'))
  assert.deepEqual(shared('rosa'), ['theo'])
  assert.throws(() => send('rosa', stale), /visibility changed/)
  send('theo', blockCommand(view('theo').me, 'tide'))
  assert.deepEqual(shared('maya'), ['ines'])
})

test('every audience change clears prior consent, including a return to the previous audience', () => {
  const { view, send, state } = fixture()
  const change = (value: GuestListAudience) => audience(find(view('tide'), surf), value)
  const see = (id: string) => find(view(id), surf)
  const before = structuredClone(state.notices)
  const narrow = change('confirmed')
  assert.throws(() => send('rally', narrow), /host/)
  send('tide', narrow)
  assert.equal(see('maya').goingList, undefined)
  assert.deepEqual(see('rosa').goingList?.ids, [])
  const stale = sharingCommand(see('alex'), true)
  send('rosa', sharingCommand(see('rosa'), true))
  assert.deepEqual(see('alex').goingList?.ids, ['rosa'])
  send('tide', change('everyone'))
  assert.deepEqual(see('maya').goingList, { ids: [] })
  assert.throws(() => send('alex', stale), /event changed/)
  assert.throws(() => send('tide', narrow), /event changed/)
  send('tide', change('host'))
  assert.equal(see('rosa').goingList, undefined)
  send('tide', change('confirmed'))
  assert.deepEqual(see('rosa').goingList?.ids, [])
  assert.deepEqual(state.notices, before)
})

test('ordinary edits from older clients preserve the audience and existing consents', () => {
  const { view, send } = fixture()
  const input = editableEvent(find(view('tide'), surf))
  delete input.guestListAudience
  send('tide', { type: 'edit', input: { ...input, venue: 'New meeting point' }, revision: 1, eventId: surf })
  const event = find(view('maya'), surf)
  assert.equal(event.guestListAudience, 'everyone')
  assert.deepEqual(event.goingList, { ids: ['ines', 'rosa', 'theo'] })
})

test('each weekly occurrence has its own consent and audience', () => {
  const { view, send, join } = fixture()
  const series = send('rally', { ...creation, input: visible, dates: 2 })
  const [first, second] = series.session.events.filter(event => event.title === visible.title)
  const shared = (id: string) => find(view('leo'), id).goingList?.ids
  join('maya', first.id)
  join('maya', second.id)
  send('maya', optIn(first.id))

  assert.deepEqual(shared(first.id), ['maya'])
  assert.deepEqual(shared(second.id), [])
  send('maya', optIn(second.id))
  send('rally', audience(first, 'host'))
  assert.equal(shared(first.id), undefined)
  assert.deepEqual(shared(second.id), ['maya'])
})

test('offline, ended and cancelled events conceal names; a host can close sharing during the event', () => {
  const { state, view, send } = fixture()
  const host = find(view('tide'), surf)
  const share = sharingCommand(find(view('alex'), surf), true)
  const end = eventEnd(host)
  assert.equal(find(offlineSession(view('rosa')), surf).goingList, undefined)
  assert.equal(find(project(state, 'rosa', end), surf).goingList, undefined)
  assert.throws(() => execute(state, 'alex', share, end), /unavailable/)
  assert.throws(() => execute(state, 'tide', audience(host, 'host'), end), /ended/)

  const live = structuredClone(state)
  const hide = audience(host, 'host')
  assert.throws(() => execute(live, 'tide', { ...hide, input: { ...hide.input, price: 1 } }, host.start), /future/)
  execute(live, 'tide', hide, host.start)
  assert.equal(find(project(live, 'rosa', host.start), surf).goingList, undefined)
  send('tide', { type: 'cancel', eventId: surf, revision: 1 })
  assert.equal(find(view('rosa'), surf).goingList, undefined)
  assert.equal(state.events.find(event => event.id === surf)?.rsvpSharing, undefined)
  assert.throws(() => send('alex', share), /changed/)
})

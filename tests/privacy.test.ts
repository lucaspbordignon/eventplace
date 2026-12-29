import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import {
  availableInvites, blockCommand, companionPlan, discover, editableEvent, eventEnd, guestAction, guestCommand, guestLabel, meetupSource,
  offlineSession, publicLink, registration, withdrawalCommand, type Command
} from '@eventplace/core'
import { execute, project, visitorPreview } from '@eventplace/core/server'

import { creation, filter, find, fixture, publicInput } from './fixtures'

const privateEvent = {
  ...creation, invitees: ['leo'], input: { ...publicInput, privacy: 'private' as const, venue: 'Secret address' }
}

test('shared links contain public details only and never disclose a profile’s private plans or votes', () => {
  const { view, send } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  const guest = view('maya')
  const studio = view('afterglow')
  const profile = publicLink(guest.me, guest)
  assert.equal(profile?.path, '/host/maya')
  assert.equal(profile?.eventId, undefined)
  assert.equal(profile?.canMeet, undefined)
  assert.equal(publicLink(studio.me, studio)?.path, '/host/afterglow')
  assert.deepEqual(publicLink(guest.me, guest), publicLink(view('leo').profiles.maya, view('leo')))
  assert.equal(publicLink(find(guest, eventId), guest), undefined)
  assert.equal(publicLink(find(studio, 'birthday'), studio), undefined)
  assert.equal(publicLink(guest.profiles.team, guest), undefined)
  assert.equal(publicLink({ ...guest.profiles.leo, interactionPaused: true }, guest), undefined)
  assert.deepEqual(publicLink(find(guest, 'jazz'), guest), publicLink(find(view('nia'), 'jazz'), view('nia')))
  assert.equal(publicLink(find(studio, 'jazz'), studio)?.canMeet, false)
})

test('shared page previews omit personal state, discussion and even the viewer’s own private plans', () => {
  const { send, state, view } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  const maya = view('maya')
  const preview = visitorPreview(state, 'maya', maya.now)

  assert.equal(find(maya, eventId).venue, 'Secret address')
  assert.ok(!preview.events.some(event => event.id === eventId))
  assert.ok(!JSON.stringify(preview).includes('Secret address'))
  assert.deepEqual(preview.notices, [])
  assert.deepEqual(preview.me.saved, [])
  assert.equal(find(preview, 'jazz').status, 'none')
  assert.deepEqual(find(preview, 'jazz').posts, [])
  assert.equal(find(maya, 'jazz').status, 'going')
})

test('private address and discussion require approval; removal immediately ends access', () => {
  const { send, view, join } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  const see = () => find(view('leo'), eventId)
  assert.equal(see().status, 'invited')
  assert.equal(see().venue, '')
  assert.ok(!view('nia').events.some(item => item.id === eventId))
  assert.throws(() => join('nia', eventId))
  join('leo', eventId)
  assert.equal(see().venue, '')
  assert.equal(see().canReadThread, false)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  assert.equal(see().venue, 'Secret address')
  assert.ok(!discover(view('leo'), filter).some(item => item.id === eventId))
  send('leo', { type: 'post', eventId, kind: 'comment', body: 'Bringing extra chess pieces' })
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'remove'))
  assert.ok(!JSON.stringify(view('leo')).includes('Secret address'))
  assert.ok(!view('leo').events.some(item => item.id === eventId))
  assert.throws(() => join('leo', eventId))
})

test('approval of a withdrawn request cannot reveal the address after a new invitation', () => {
  const { send, view, join, leave, state } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  const host = () => find(view('maya'), eventId)
  join('leo', eventId)
  const stale = guestCommand(host(), 'leo', 'approve')

  leave('leo', eventId)
  send('maya', guestCommand(host(), 'leo', 'invite'))
  join('leo', eventId)
  const pending = structuredClone(state)
  assert.throws(() => send('maya', stale), /RSVP changed/)
  assert.deepEqual(state, pending)
  assert.equal(find(view('leo'), eventId).venue, '')
  assert.equal(find(view('leo'), eventId).canReadThread, false)

  send('maya', guestCommand(host(), 'leo', 'approve'))
  assert.equal(find(view('leo'), eventId).venue, privateEvent.input.venue)
})

test('host updates reach the inbox, discussion is member-only, reports are independent', () => {
  const { send, view } = fixture()
  const eventId = 'jazz'
  const comment = { type: 'post' as const, eventId, body: 'See you there', kind: 'comment' as const }
  assert.throws(() => send('nia', comment))
  assert.deepEqual(find(view('nia'), eventId).posts, [])
  assert.throws(() => send('leo', { ...comment, kind: 'update' }))
  send('afterglow', { ...comment, kind: 'update' })
  assert.ok(view('maya').notices.some(item => item.eventId === eventId))
  send('afterglow', { type: 'lock', eventId, active: true })
  assert.throws(() => send('leo', comment), /paused/)
  send('maya', { type: 'report', eventId, postId: 'trumpet', reason: 'Harassment', details: 'Review this.' })
  assert.deepEqual(view('afterglow').reports, [])
  const report = view('team').reports[0]
  assert.ok(!('reporter' in report))
  const review = { type: 'review' as const, reportId: report.id, outcome: 'hide' as const }
  assert.throws(() => send('afterglow', review))
  send('team', review)
  assert.ok(!find(view('maya'), eventId).posts.some(item => item.id === 'trumpet'))
})

test('draft visibility, named invitations, RSVP and waitlist states are separate', () => {
  const { send, view, join, leave } = fixture()
  const eventId = send('maya', { ...privateEvent, draft: true, invitees: ['leo', 'nia'] }).eventId!
  assert.ok(!view('leo').events.some(item => item.id === eventId))
  send('maya', { type: 'publish', eventId, revision: 1 })
  for (const personId of ['leo', 'nia']) {
    join(personId, eventId)
    send('maya', guestCommand(find(view('maya'), eventId), personId, 'approve'))
  }
  assert.equal(find(view('nia'), eventId).status, 'waiting')
  assert.equal(find(view('nia'), eventId).venue, '')
  leave('leo', eventId)
  assert.equal(find(view('nia'), eventId).venue, 'Secret address')
})

test('private waitlists follow approval order, including during the event', () => {
  const { state, send, join, view } = fixture()
  const eventId = send('rally', { ...privateEvent, invitees: ['leo', 'maya', 'nia'] }).eventId!
  for (const personId of ['leo', 'nia', 'maya']) {
    join(personId, eventId)
    send('rally', guestCommand(find(view('rally'), eventId), personId, 'approve'))
  }
  const atStart = publicInput.start
  const see = (id: string) => find(project(state, id, atStart), eventId)
  execute(state, 'leo', withdrawalCommand(see('leo')), atStart)

  assert.equal(see('nia').status, 'going')
  assert.equal(see('nia').venue, privateEvent.input.venue)
  assert.equal(see('maya').status, 'waiting')
  assert.equal(see('maya').venue, '')
})

test('expired and cancelled private plans hide their address, description and thread', () => {
  const { state, send, join, view } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  send('maya', { type: 'post', kind: 'update', body: 'Private access code', eventId })
  const past = project(state, 'leo', eventEnd(publicInput))
  send('maya', { type: 'cancel', eventId, revision: 1 })
  for (const session of [past, view('leo')]) {
    const event = find(session, eventId)
    assert.ok(!event.canReadThread)
    assert.deepEqual(event.posts, [])
    assert.equal(event.description, '')
    assert.equal(event.venue, '')
    assert.ok(!JSON.stringify(session).includes('Private access code'))
  }
  assert.equal(find(view('maya'), eventId).venue, privateEvent.input.venue)
})

test('blocking before approval keeps the address sealed and prevents future invitations', () => {
  const { send, view, join } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  join('leo', eventId)
  send('leo', blockCommand(view('leo').me, 'maya'))
  const host = view('maya')
  const event = find(host, eventId)
  assert.equal(guestLabel(event, event.guests[0], host.profiles.leo), 'Request paused')
  assert.equal(guestAction(event, event.guests[0], host.profiles.leo), undefined)
  assert.ok(!availableInvites(host).some(profile => profile.id === 'leo'))
  assert.ok(!('blocked' in host.profiles.leo))
  assert.throws(() => send('maya', guestCommand(event, 'leo', 'approve')), /can’t join/)
  assert.throws(() => send('maya', privateEvent))
  assert.equal(find(view('leo'), eventId).venue, '')
})

test('blocking revokes unsent and outstanding invitations without issuing a new one on unblock', () => {
  const { send, view, join } = fixture()
  const draft = send('maya', { ...privateEvent, draft: true }).eventId!
  const published = send('maya', privateEvent).eventId!
  send('leo', blockCommand(view('leo').me, 'maya'))
  send('maya', { type: 'publish', eventId: draft, revision: 1 })
  send('leo', blockCommand(view('leo').me, 'maya'))

  for (const id of [draft, published]) {
    assert.ok(!view('leo').events.some(event => event.id === id))
    assert.throws(() => join('leo', id))
    assert.deepEqual(find(view('maya'), id).guests, [])
  }
  assert.ok(!view('leo').notices.some(item => item.eventId === draft))
})

test('declining or blocking keeps a report action on the original invitation without sending a fresh alert', () => {
  const eventId = 'birthday-picnic'
  const report = { type: 'report', eventId, reason: 'Harassment', details: '' } satisfies Command
  const decline = withdrawalCommand(find(fixture().view('maya'), eventId))
  const block = blockCommand(fixture().view('maya').me, 'nia')
  for (const action of [decline, block]) {
    const { send, view } = fixture()
    const invitation = view('maya').notices[0]
    assert.equal(invitation.kind, 'invitation')
    send('maya', { type: 'read', noticeId: invitation.id, all: false })
    send('maya', action)
    const notices = view('maya').notices.filter(item => item.eventId === eventId)
    assert.deepEqual(notices.map(item => [item.id, item.read, item.kind]), [[invitation.id, true, 'access-ended']])
    assert.throws(() => send('leo', report))
    send('maya', report)
    assert.ok(!view('maya').events.some(item => item.id === eventId))
    assert.equal(view('team').reports[0].eventTitle, 'Private event')
  }
})

test('a blocked waiter is skipped without leaking the venue or taking the next spot', () => {
  const { send, view, join, leave } = fixture()
  const invitees = ['leo', 'maya', 'nia']
  const eventId = send('rally', { ...privateEvent, invitees }).eventId!
  for (const personId of invitees) {
    join(personId, eventId)
    send('rally', guestCommand(find(view('rally'), eventId), personId, 'approve'))
  }
  send('maya', blockCommand(view('maya').me, 'rally'))
  leave('leo', eventId)

  assert.equal(find(view('nia'), eventId).status, 'going')
  assert.equal(find(view('maya'), eventId).status, 'waiting')
  assert.ok(!JSON.stringify(view('maya')).includes(privateEvent.input.venue))
  assert.ok(!view('maya').notices.some(item => item.title.includes('off the waitlist')))
  leave('nia', eventId)
  assert.equal(find(view('maya'), eventId).venue, '')
  send('maya', blockCommand(view('maya').me, 'rally'))
  assert.equal(find(view('maya'), eventId).venue, privateEvent.input.venue)
  assert.equal(view('maya').notices.filter(item => item.title.includes('off the waitlist')).length, 1)
})

test('a host block seals a confirmed private plan while leaving withdrawal available', () => {
  const { send, view, join } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  send('maya', { type: 'post', kind: 'update', eventId, body: 'Use the side entrance.' })
  send('maya', blockCommand(view('maya').me, 'leo'))

  const session = view('leo')
  const event = find(session, eventId)
  assert.equal(registration(event, session.me, session.now).mode, 'leave')
  assert.equal(event.canReadThread, false)
  assert.equal(event.venue, '')
  assert.deepEqual(event.posts, [])
  assert.throws(() => send('leo', { type: 'post', kind: 'comment', eventId, body: 'Hello' }))
  send('leo', withdrawalCommand(event))
  assert.ok(!view('leo').events.some(item => item.id === eventId))
})

test('a stale unblock cannot undo a later block or reveal the private address', () => {
  const { send, view, join, state } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  const change = (id: string) => blockCommand(view('maya').me, id)
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  send('maya', change('leo'))
  const stale = change('leo')
  send('maya', change('nia'))
  send('maya', stale)
  assert.equal(find(view('leo'), eventId).venue, privateEvent.input.venue)
  send('maya', change('leo'))

  const blocked = structuredClone(state)
  assert.throws(() => send('maya', stale), /block settings changed/)
  assert.deepEqual(state, blocked)
  assert.equal(find(view('leo'), eventId).venue, '')
  assert.ok(!('blockRevisions' in view('leo').profiles.maya))
  assert.ok(!JSON.stringify(visitorPreview(state, 'maya', view('maya').now)).includes('blockRevisions'))
})

test('a failed group invitation leaves no partial notices, dates or guest lists', () => {
  const { send, state, view } = fixture()
  send('nia', blockCommand(view('nia').me, 'maya'))
  const original = structuredClone(state)
  assert.throws(() => send('maya', { ...privateEvent, dates: 3, invitees: ['leo', 'nia'] }))
  assert.deepEqual(state, original)
})

test('a host can correct draft recipients without sending invitations or removal alerts', () => {
  const { send, view } = fixture()
  const eventId = send('maya', { ...privateEvent, draft: true }).eventId!
  const draft = find(view('maya'), eventId)
  const guest = guestCommand(draft, 'leo', 'remove')
  assert.throws(() => send('maya', guestCommand(draft, 'leo', 'check-in')))
  assert.throws(() => send('nia', guest))
  send('maya', guest)
  send('maya', guestCommand(find(view('maya'), eventId), 'nia', 'invite'))

  assert.deepEqual(find(view('maya'), eventId).guests.map(item => item.id), ['nia'])
  assert.throws(() => send('maya', { type: 'publish', eventId, revision: 1 }), /changed/)
  assert.ok(!view('nia').notices.some(item => item.eventId === eventId))
  send('maya', { type: 'publish', eventId, revision: 3 })
  assert.ok(!view('leo').notices.some(item => item.eventId === eventId))
  assert.equal(view('nia').notices.filter(item => item.eventId === eventId).length, 1)
  assert.equal(find(view('nia'), eventId).status, 'invited')
})

test('stale draft actions cannot send live invitations or remove published guests', () => {
  const { send, view } = fixture()
  const eventId = send('maya', { ...privateEvent, draft: true }).eventId!
  const draft = find(view('maya'), eventId)
  send('maya', { type: 'publish', eventId, revision: draft.revision })

  assert.throws(() => send('maya', guestCommand(draft, 'nia', 'invite')), /changed/)
  assert.throws(() => send('maya', guestCommand(draft, 'leo', 'remove')), /changed/)
  assert.equal(find(view('leo'), eventId).status, 'invited')
  assert.ok(!view('nia').notices.some(item => item.eventId === eventId))
})

test('only the host can delete an unchanged draft; no trace appears in guest inboxes', () => {
  const { send, view } = fixture()
  const eventId = send('maya', { ...privateEvent, draft: true }).eventId!
  const discard = { type: 'discard', eventId, revision: 1 } satisfies Command
  assert.throws(() => send('leo', discard))
  assert.throws(() => send('maya', { ...discard, revision: 2 }))
  assert.throws(() => send('afterglow', { ...discard, eventId: 'jazz' }))
  assert.throws(() => send('maya', { type: 'report', eventId, reason: 'Harassment', details: '' }))

  send('maya', discard)
  assert.ok(!view('maya').events.some(item => item.id === eventId))
  assert.ok(!view('leo').notices.some(item => item.eventId === eventId))
  assert.throws(() => send('maya', { type: 'publish', eventId, revision: 1 }))
})

test('a private meetup links to a public date without enrolling friends or revealing them to its organizer', () => {
  const { send, view, join } = fixture()
  const maya = view('maya')
  const source = find(maya, 'green-line')
  const input = { ...companionPlan(source, maya.now), venue: 'Secret meeting room' }
  const eventId = send('maya', { ...privateEvent, input, sourceId: source.id }).eventId!
  const plan = find(view('leo'), eventId)
  assert.equal(plan.start, '2026-12-27T17:00')
  assert.equal(plan.venue, '')
  assert.equal(meetupSource(plan, view('leo'))?.event.id, source.id)
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  assert.equal(find(view('leo'), source.id).status, 'none')
  assert.equal(find(view('maya'), source.id).status, 'none')
  assert.ok(!JSON.stringify(view('green')).includes(eventId))
  assert.ok(!JSON.stringify(view('green')).includes(input.venue))

  const change = { ...editableEvent(source), start: '2026-12-27T19:00' }
  send('green', { type: 'edit', eventId: source.id, input: change, revision: 1 })
  assert.equal(meetupSource(plan, view('leo'))?.event.start, change.start)
  assert.equal(find(view('maya'), eventId).start, plan.start)
  join('leo', source.id)
  send('green', { type: 'cancel', eventId: source.id, revision: 2 })

  const leo = view('leo')
  assert.equal(find(leo, eventId).state, 'published')
  assert.match(meetupSource(find(leo, eventId), leo)!.hint, /cancelled/)
  assert.equal(leo.notices.filter(item => item.title.includes('cancelled')).length, 1)
  assert.equal(view('maya').notices[0].eventId, eventId)
  assert.match(view('maya').notices[0].title, /public event .* cancelled/)
  assert.ok(!view('maya').notices[0].title.includes(input.title))
})

test('a linked meetup must be one private date for an available public event, including at draft publication', () => {
  const { send, view } = fixture()
  const meetup = { ...privateEvent, sourceId: 'jazz' }
  const privateId = send('nia', { ...privateEvent, invitees: ['maya'] }).eventId!
  assert.throws(() => send('maya', { ...meetup, dates: 2 }))
  assert.throws(() => send('maya', { ...creation, sourceId: 'jazz' }))
  for (const sourceId of [privateId, 'birthday', 'last-set', 'unlisted']) {
    assert.throws(() => send('maya', { ...meetup, sourceId }))
  }

  const draft = send('maya', { ...meetup, draft: true }).eventId!
  send('afterglow', { type: 'cancel', eventId: 'jazz', revision: 1 })
  assert.throws(() => send('maya', meetup))
  assert.throws(() => send('maya', { type: 'publish', eventId: draft, revision: 1 }))
  assert.ok(!view('leo').notices.some(item => item.eventId === draft))
})

test('offline views conceal private addresses and discussions until membership is checked again', () => {
  const { send, view, join } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  send('maya', { type: 'post', kind: 'update', eventId, body: 'Look for the blue ribbon.' })

  const online = view('leo')
  const offline = offlineSession(online)
  assert.equal(find(offline, eventId).status, 'going')
  assert.equal(find(offline, eventId).venue, '')
  assert.equal(find(offline, eventId).description, '')
  assert.ok(!JSON.stringify(offline).includes('Look for the blue ribbon.'))
  assert.deepEqual(find(offline, 'jazz').posts, [])
  assert.equal(find(online, eventId).venue, privateEvent.input.venue)
})

test('a reviewer must reconfirm an edited private event without getting its title, venue or roster', () => {
  const { send, view, state } = fixture()
  const eventId = send('maya', privateEvent).eventId!
  send('leo', { type: 'report', eventId, reason: 'Wrong details or spam', details: 'Check this plan.' })
  const report = view('team').reports[0]
  const cancel = { type: 'review', reportId: report.id, outcome: 'cancel' } as const
  const input = { ...privateEvent.input, title: 'Private dinner', venue: 'Our new meeting place' }
  send('maya', { type: 'edit', eventId, revision: 1, input })

  const edited = structuredClone(state)
  assert.throws(() => execute(state, 'team', cancel, view('team').now))
  assert.throws(() => send('team', { ...cancel, revision: report.eventRevision! }), /event changed/)
  assert.deepEqual(state, edited)

  const team = view('team')
  const [current] = team.reports
  assert.equal(current.reportedRevision, 1)
  assert.equal(current.eventRevision, 2)
  assert.equal(current.eventTitle, 'Private event')
  assert.ok(!team.events.some(item => item.id === eventId))
  assert.ok(!JSON.stringify(team).includes(input.venue))
  assert.ok(!JSON.stringify(team).includes(input.title))
  send('team', { ...cancel, revision: current.eventRevision! })
  assert.equal(find(view('maya'), eventId).state, 'cancelled')
  assert.equal(view('team').reports[0].outcome, 'cancel')
})

test('former guests can report a private event without regaining access or exposing its name to reviewers', () => {
  const { send, view, join, leave } = fixture()
  const eventId = send('maya', { ...privateEvent, invitees: ['leo', 'nia'] }).eventId!
  join('leo', eventId)
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'approve'))
  send('maya', { type: 'post', kind: 'update', eventId, body: 'Look for the blue ribbon.' })
  const postId = find(view('leo'), eventId).posts[0].id
  send('maya', guestCommand(find(view('maya'), eventId), 'leo', 'remove'))
  join('nia', eventId)
  leave('nia', eventId)

  const report = { type: 'report', eventId, reason: 'Harassment', details: 'Please review.' } satisfies Command
  assert.throws(() => send('eva', report))
  assert.throws(() => send('leo', { ...report, postId }))
  for (const id of ['leo', 'nia']) {
    assert.equal(view(id).notices[0].kind, 'access-ended')
    send(id, report)
    assert.ok(!view(id).events.some(event => event.id === eventId))
  }
  const team = view('team')
  assert.equal(team.reports.length, 2)
  assert.ok(team.reports.every(entry => entry.canCancel && entry.eventTitle === 'Private event'))
  assert.ok(!JSON.stringify(team).includes(privateEvent.input.venue))
  assert.ok(!JSON.stringify(team).includes(privateEvent.input.title))
  assert.ok(!JSON.stringify(team).includes('Look for the blue ribbon.'))
  send('team', { type: 'review', reportId: team.reports[0].id, outcome: 'cancel', revision: team.reports[0].eventRevision! })
  assert.match(view('maya').notices[0].title, /review team cancelled/)
  assert.ok(!view('team').reports[1].canCancel)
  assert.deepEqual(view('maya').reports, [])
})

import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import { blockCommand, collection, discussionPosts, guestCommand, management, registration, type Command } from '@eventplace/core'
import { execute, project } from '@eventplace/core/server'

import { creation, find, fixture, now, publicInput } from './fixtures'

const vote = { type: 'vote', choice: 0, profileId: 'afterglow', questionId: 'next-stage' } satisfies Command
const ask = { type: 'ask', question: 'What time?', options: ['Lunch', 'Dinner'] } satisfies Command
const follow = { type: 'follow', profileId: 'afterglow', active: true } satisfies Command

test('public profile edits and private interests reject stale writes independently', () => {
  const { send, view } = fixture()
  const profile = { type: 'profile', revision: 1, name: 'Maya Demo', city: 'Porto', bio: 'Here for tennis.' } satisfies Command
  const interests = { type: 'interests', revision: 1, categories: ['Sports', 'Arts'] } satisfies Command
  send('maya', profile)
  send('maya', interests)
  assert.throws(() => send('maya', { ...profile, name: 'Earlier draft' }), /changed/)
  assert.throws(() => send('maya', { ...interests, categories: [] }), /changed/)

  const { me, sequence } = view('maya')
  assert.equal(sequence, 3)
  assert.equal(me.name, profile.name)
  assert.deepEqual(me.interests, interests.categories)
  assert.equal(me.profileRevision, 2)
  assert.equal(me.interestsRevision, 2)
  const publicProfile = view('leo').profiles.maya
  assert.equal(publicProfile.bio, profile.bio)
  assert.ok(!('profileRevision' in publicProfile || 'interestsRevision' in publicProfile || 'interests' in publicProfile))
})

test('organizers keep the latest company details when another studio submits an older draft', () => {
  const { send, view } = fixture()
  const profile = { type: 'profile', revision: 1, name: 'New Rally Club', city: 'Lisbon', bio: 'Open courts.' } satisfies Command
  send('rally', profile)
  assert.throws(() => send('rally', { ...profile, city: 'Porto' }), /changed/)
  send('rally', { ...profile, revision: 2, bio: 'Bring a racket.' })

  const club = view('maya').profiles.rally
  assert.equal(club.city, 'Lisbon')
  assert.equal(club.bio, 'Bring a racket.')
  assert.equal(view('rally').me.profileRevision, 3)
})

test('reading one notice leaves others unread and marking all stops at the newest one the viewer saw', () => {
  const { send, view } = fixture()
  const [invitation, update] = view('maya').notices
  const read = { type: 'read', noticeId: invitation.id, all: false } satisfies Command
  assert.throws(() => send('nia', read), /inbox/)
  assert.throws(() => send('leo', { ...read, all: true }), /inbox/)
  send('maya', read)
  assert.deepEqual(view('maya').notices.map(item => item.read), [true, false])

  send('afterglow', { type: 'post', eventId: 'jazz', kind: 'update', body: 'The gate is open!' })
  send('maya', { ...read, all: true })
  const messages = view('maya').notices
  assert.deepEqual(messages.map(item => item.read), [false, true, true])
  assert.equal(messages[2].id, update.id)
  assert.equal(view('leo').notices[0].read, false)
})

test('only followers can vote and hosts see totals without voter identities', () => {
  const { send, view } = fixture()
  assert.throws(() => send('maya', vote), /Follow/)
  send('maya', follow)
  send('maya', vote)
  send('maya', vote)
  assert.equal(view('maya').questions.afterglow.choice, 0)
  const poll = view('afterglow').questions.afterglow
  assert.deepEqual(poll.counts, [2, 1])
  assert.ok(!('votes' in poll))
  assert.equal(poll.choice, undefined)
  assert.ok(!('following' in view('afterglow').profiles.maya))
  send('maya', { ...vote, choice: 1 })
  assert.deepEqual(view('team').questions.afterglow.counts, [1, 2])
  send('maya', { ...vote, choice: 'clear' })
  assert.deepEqual(view('maya').questions.afterglow.counts, [1, 1])
})

test('unfollowing removes a vote, blocking hides the poll, closed polls reject stale votes', () => {
  const { send, view } = fixture()
  send('leo', { ...follow, active: false })
  assert.deepEqual(view('maya').questions.afterglow.counts, [0, 1])
  send('nia', blockCommand(view('nia').me, follow.profileId))
  assert.ok(!view('nia').questions.afterglow)
  assert.deepEqual(view('maya').questions.afterglow.counts, [0, 0])
  assert.throws(() => send('nia', follow))
  assert.throws(() => send('maya', ask))
  assert.throws(() => send('afterglow', ask))
  assert.throws(() => send('rally', { type: 'closeQuestion', questionId: vote.questionId }))

  send('afterglow', { type: 'closeQuestion', questionId: vote.questionId })
  assert.throws(() => send('afterglow', { ...ask, options: ['Lunch', ' lunch '] }))
  send('afterglow', ask)
  assert.throws(() => send('maya', vote), /closed/)
  assert.deepEqual(view('afterglow').questions.afterglow.counts, [0, 0])
})

test('host notices go only to confirmed guests and blocked posts stay hidden', () => {
  const { view, send, join } = fixture()
  const eventId = send('rally', creation).eventId!
  const update = { type: 'post', eventId, kind: 'update', body: 'Court 4' } satisfies Command
  join('maya', eventId)
  join('nia', eventId)
  send('rally', update)
  assert.equal(view('maya').notices.filter(item => item.eventId === eventId).length, 1)
  assert.deepEqual(view('nia').notices, [])
  send('maya', blockCommand(view('maya').me, 'rally'))
  send('rally', update)
  const guest = find(view('maya'), eventId)
  assert.deepEqual(discussionPosts(guest), [])
  assert.equal(view('maya').notices.filter(item => item.eventId === eventId).length, 1)
  assert.equal(registration(guest, view('maya').me, now).mode, 'leave')
  send('rally', { type: 'cancel', eventId, revision: 1 })
  assert.match(view('maya').notices[0].title, /cancelled/)
})

test('only check-ins at completed public events count toward repeat and cross-host visits', () => {
  const { state, view, join, send } = fixture()
  const counts = { checkIns: 5, visitors: 5, repeatVisitors: 0, multipleHosts: 0 }
  assert.deepEqual(view('team').pilot, counts)
  assert.equal(view('afterglow').pilot, undefined)
  const checkIn = (host: string, id: string) => send(host, guestCommand(find(view(host), id), 'maya', 'check-in'))
  checkIn('afterglow', 'jazz')
  join('maya', 'tennis-tonic')
  checkIn('rally', 'tennis-tonic')
  const input = { ...publicInput, privacy: 'private' as const }
  const eventId = send('leo', { ...creation, input, invitees: ['maya'] }).eventId!
  join('maya', eventId)
  send('leo', guestCommand(find(view('leo'), eventId), 'maya', 'approve'))
  checkIn('leo', eventId)
  assert.deepEqual(view('team').pilot, counts)
  const later = project(state, 'team', '2027-01-01T12:00')
  assert.deepEqual(later.pilot, { checkIns: 7, visitors: 5, repeatVisitors: 1, multipleHosts: 1 })
})

test('attendance feedback is private and independent of the host check-in', () => {
  const { view, send } = fixture()
  const attendance = { type: 'attendance', eventId: 'last-set', answer: 'no' } satisfies Command
  assert.throws(() => send('nia', attendance))
  assert.throws(() => send('maya', { ...attendance, eventId: 'jazz' }))
  send('maya', attendance)
  const past = collection(view('maya'), 'past')
  assert.equal(past[0].attendance, 'no')
  assert.equal(past[0].checkedIn, true)
  for (const actor of ['team', 'leo', 'afterglow']) {
    assert.equal(find(view(actor), 'last-set').attendance, undefined)
  }
  assert.equal(view('team').pilot?.checkIns, 5)
})

test('a draft can be rescheduled even if its original date has passed', () => {
  const { state, send, view } = fixture()
  const eventId = send('rally', { ...creation, draft: true }).eventId!
  const later = '2027-01-01T12:00'
  const input = { ...publicInput, start: '2027-01-02T19:00' }

  assert.equal(management(find(view('rally'), eventId), later).editable, true)
  assert.throws(() => execute(state, 'rally', { type: 'publish', eventId, revision: 1 }, later))
  execute(state, 'rally', { type: 'edit', eventId, revision: 1, input }, later)
  execute(state, 'rally', { type: 'publish', eventId, revision: 2 }, later)
  assert.equal(find(view('maya'), eventId).start, input.start)
})

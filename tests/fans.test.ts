import { strict as assert } from 'node:assert'
import { test } from 'node:test'

import { addDays, addMinutes, blockCommand, followedAnnouncements, type Command } from '@eventplace/core'
import { execute, project, visitorPreview } from '@eventplace/core/server'

import { fixture, now } from './fixtures'

const publish = { type: 'publishAnnouncement', body: 'Look for the blue rackets.' } satisfies Command
const follow = { type: 'follow', profileId: 'rally', active: true } satisfies Command
const report = {
  type: 'reportCompanyPost', profileId: 'afterglow', kind: 'announcement', postId: 'solo-welcome',
  reason: 'Wrong details or spam', details: 'Fictional notes for the review team.'
} satisfies Command
const question = { ...report, kind: 'question', postId: 'next-stage' } satisfies Command

test('a company can publish one public announcement; followers see news in order without alerts', () => {
  const { state, view, send } = fixture()
  const guest = view('maya')
  assert.deepEqual(followedAnnouncements(guest), [])
  assert.deepEqual(visitorPreview(state, 'maya', now).announcements, {})
  assert.throws(() => send('maya', publish), /organizers/)
  assert.throws(() => send('team', publish))
  assert.throws(() => send('rally', { ...publish, body: '  ' }))
  assert.throws(() => send('rally', { ...publish, body: 'a'.repeat(281) }))
  const posted = execute(state, 'rally', publish, addMinutes(now, 1)).session.announcements.rally
  const current = (id: string) => project(state, id, posted.at)
  assert.deepEqual(current('maya').announcements.rally, posted)
  assert.deepEqual(followedAnnouncements(current('leo')).map(item => item.host.id), ['rally', 'afterglow'])
  assert.deepEqual(current('leo').notices, [])
  assert.deepEqual(current('maya').notices, guest.notices)
  execute(state, 'maya', follow, posted.at)
  assert.deepEqual(followedAnnouncements(current('maya')), [{ host: guest.profiles.rally, note: posted }])
})

test('edits replace the exact announcement, and stale edits or removals preserve its replacement', () => {
  const { send, view } = fixture()
  const initial = send('rally', publish).session.announcements.rally
  const update = { ...publish, previousId: initial.id, body: 'a'.repeat(280) }
  const remove = { type: 'removeAnnouncement', announcementId: initial.id } satisfies Command
  assert.throws(() => send('afterglow', update))
  assert.throws(() => send('afterglow', remove))
  assert.throws(() => send('maya', remove))
  const next = send('rally', update).session.announcements.rally
  assert.notEqual(next.id, initial.id)
  assert.throws(() => send('rally', publish), /changed/)
  assert.throws(() => send('rally', update), /changed/)
  assert.throws(() => send('rally', remove), /changed/)
  assert.equal(view('maya').announcements.rally.body, update.body)
  send('rally', { ...remove, announcementId: next.id })
  assert.ok(!view('maya').announcements.rally)
  assert.ok(view('maya').announcements.afterglow)
})

test('expiration removes announcements from profiles and Following while preserving report evidence', () => {
  const { state, send, view } = fixture()
  const note = view('maya').announcements.afterglow
  const expires = addDays(now, 7)
  assert.equal(note.expires, expires)
  send('maya', report)
  assert.equal(followedAnnouncements(project(state, 'leo', addMinutes(expires, -1))).length, 1)
  assert.deepEqual(followedAnnouncements(project(state, 'leo', expires)), [])
  assert.ok(!project(state, 'maya', expires).announcements.afterglow)
  assert.throws(() => execute(state, 'leo', report, expires))
  const item = project(state, 'team', expires).reports[0]
  assert.equal(item.excerpt, note.body)
  assert.equal(item.canHide, false)
  assert.throws(() => execute(state, 'team', { type: 'review', reportId: item.id, outcome: 'hide' }, expires))
  const fresh = execute(state, 'afterglow', publish, expires)
  assert.equal(fresh.session.announcements.afterglow.body, publish.body)
})

test('blocking in either direction hides both company posts and rejects reports on hidden content', () => {
  const { send, view } = fixture()
  send('leo', blockCommand(view('leo').me, 'afterglow'))
  send('afterglow', blockCommand(view('afterglow').me, 'nia'))
  for (const guest of ['leo', 'nia']) {
    const session = view(guest)
    assert.ok(!session.announcements.afterglow)
    assert.ok(!session.questions.afterglow)
    assert.deepEqual(followedAnnouncements(session), [])
    assert.throws(() => send(guest, report), /unavailable/)
    assert.throws(() => send(guest, question), /unavailable/)
  }
  assert.throws(() => send('afterglow', report))
  assert.throws(() => send('rally', question))
  assert.throws(() => send('maya', { ...report, profileId: 'rally' }))
  assert.throws(() => send('maya', { ...question, postId: report.postId }))
  assert.deepEqual(view('team').reports, [])
})

test('only reviewers see company reports; removing a post sends generic, unlinked notices', () => {
  const { send, view } = fixture()
  const before = view('afterglow')
  send('maya', report)
  const item = view('team').reports[0]
  assert.equal(item.excerpt, before.announcements.afterglow.body)
  assert.equal(item.details, report.details)
  assert.ok(item.canHide && !item.canCancel)
  assert.ok(!('reporter' in item))
  assert.deepEqual(view('afterglow').notices, before.notices)
  for (const id of ['maya', 'leo', 'afterglow']) assert.deepEqual(view(id).reports, [])
  const remove = { type: 'review', reportId: item.id, outcome: 'hide' } satisfies Command
  assert.throws(() => send('afterglow', remove))
  assert.throws(() => send('team', { ...remove, outcome: 'cancel', revision: 1 }), /company post/)
  send('team', remove)
  assert.throws(() => send('team', remove), /closed/)
  const host = view('afterglow')
  assert.ok(!host.announcements.afterglow)
  assert.deepEqual(host.questions, before.questions)
  assert.deepEqual(host.events, before.events)
  assert.match(host.notices[0].title, /removed your public announcement/)
  const [closed, filed] = view('maya').notices
  assert.match(closed.title, /is complete/)
  assert.match(filed.title, /received/)
  for (const notice of [closed, filed, host.notices[0]]) {
    assert.ok(!notice.eventId)
    assert.doesNotMatch(notice.title, /Maya|Afterglow|yellow flower|Fictional/i)
  }
  send('maya', { type: 'read', noticeId: closed.id, all: false })
  assert.deepEqual(view('maya').notices.slice(0, 2).map(item => item.read), [true, false])
})

test('a pending review cannot remove a replacement announcement or poll, even with identical text', () => {
  const { send, view } = fixture()
  const { announcements, questions } = view('afterglow')
  const { options, question: prompt } = questions.afterglow
  send('maya', report)
  send('leo', question)
  send('afterglow', { ...publish, body: announcements.afterglow.body, previousId: report.postId })
  send('afterglow', { type: 'closeQuestion', questionId: question.postId })
  send('afterglow', { type: 'ask', question: prompt, options })
  for (const item of view('team').reports) {
    assert.equal(item.canHide, false)
    assert.throws(() => send('team', { type: 'review', outcome: 'hide', reportId: item.id }))
    send('team', { type: 'review', outcome: 'dismiss', reportId: item.id })
  }
  assert.throws(() => send('maya', report))
  assert.throws(() => send('maya', question))
  assert.equal(view('maya').announcements.afterglow.body, announcements.afterglow.body)
  assert.deepEqual(view('maya').questions.afterglow.counts, [0, 0])
})

test('a fan vote report snapshots the question and options without voter data', () => {
  const { send, view } = fixture()
  send('leo', question)
  const item = view('team').reports[0]
  assert.equal(item.excerpt, 'Which set should we add next?\nRooftop jazz\nDisco by the river')
  assert.ok(!('votes' in item || 'choice' in item || 'counts' in item || 'reporter' in item))
  const review = { type: 'review', reportId: item.id, outcome: 'hide' } satisfies Command
  assert.throws(() => send('team', { ...review, outcome: 'cancel', revision: 1 }), /company post/)
  send('team', review)
  assert.ok(!view('leo').questions.afterglow)
  assert.ok(view('leo').announcements.afterglow)
  assert.throws(() => send('leo', { type: 'vote', profileId: 'afterglow', questionId: 'next-stage', choice: 0 }))
  assert.equal(view('team').reports[0].excerpt, item.excerpt)
})

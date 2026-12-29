import { expect, test } from '@playwright/test'

import { guestCommand, localNow, newEvent, sharingCommand, withdrawalCommand, type Command } from '@eventplace/core'

import { actor, listing, send, view } from './helpers'

function create(privacy: 'public' | 'private', title = 'End of year singles') {
  return {
    type: 'create', dates: 1, draft: false, invitees: privacy === 'private' ? ['leo'] : [],
    input: {
      ...newEvent(localNow(), 'Lisbon'), title, description: 'Meet at the gate.',
      venue: privacy === 'private' ? 'Private tennis court' : 'Public tennis court', privacy, capacity: 1
    }
  } satisfies Command
}

test('two simultaneous RSVPs fill one seat, then promote one waiter exactly once', async ({ request }) => {
  const eventId = (await send(request, 'rally', create('public'))).eventId!
  const join = { type: 'rsvp', eventId, active: true } satisfies Command
  await Promise.all(['nia', 'leo'].map(id => send(request, id, join)))

  const host = await view(request, 'rally')
  const event = host.events.find(event => event.id === eventId)!
  expect(event.guests.map(guest => guest.status)).toEqual(['going', 'waiting'])

  const [first, second] = event.guests
  await send(request, first.id, withdrawalCommand(await listing(request, first.id, eventId)))
  await send(request, second.id, join)
  const guest = await view(request, second.id)
  expect(guest.events.find(event => event.id === eventId)).toMatchObject({ status: 'going', guests: [] })
  const promotions = guest.notices.filter(notice => notice.eventId === eventId && notice.title.includes('off the waitlist'))
  expect(promotions).toHaveLength(1)
})

test('stale approvals and check-ins cannot affect replacement registrations', async ({ request }) => {
  const eventId = (await send(request, 'rally', create('private'))).eventId!
  const current = () => listing(request, 'rally', eventId)
  const join = { type: 'rsvp', eventId, active: true } satisfies Command
  await send(request, 'leo', join)
  const old = guestCommand(await current(), 'leo', 'approve')
  await send(request, 'leo', withdrawalCommand(await listing(request, 'leo', eventId)))
  await send(request, 'rally', guestCommand(await current(), 'leo', 'invite'))
  await send(request, 'leo', join)

  const attempt = (data: Command) => request.post('/api/session', { headers: actor('rally'), data })
  expect((await attempt(old)).status()).toBe(409)
  expect(await listing(request, 'leo', eventId)).toMatchObject({ status: 'pending', venue: '', canReadThread: false })

  const pending = await current()
  await send(request, 'rally', guestCommand(pending, 'leo', 'approve'))
  expect((await attempt(guestCommand(pending, 'leo', 'check-in'))).status()).toBe(409)
  expect(await listing(request, 'leo', eventId)).toMatchObject({ status: 'going', checkedIn: false })
})

test('private, draft, past and cancelled plans cannot generate active public invitations', async ({ request }) => {
  const id = (await send(request, 'rally', create('private'))).eventId!
  for (const target of [id, 'birthday', 'last-set']) {
    for (const kind of ['card', 'calendar']) {
      const file = await request.get(`/api/${kind}/${target}`)
      expect(file.status()).toBe(404)
    }
  }
  const outsider = await request.get(`/event/${id}`)
  expect(await outsider.text()).not.toContain('Private tennis court')
  const guest = await view(request, 'leo')
  expect(guest.events.find(item => item.id === id)).toMatchObject({ venue: '', description: '', status: 'invited' })
  const eventId = (await send(request, 'rally', create('public'))).eventId!
  await send(request, 'rally', { type: 'cancel', eventId, revision: 1 })
  expect((await request.get(`/api/card/${eventId}`)).status()).toBe(404)
  expect(await (await request.get(`/api/calendar/${eventId}`)).text()).toContain('STATUS:CANCELLED')
})

test('public links produce a PNG and Lisbon calendar with no guest details', async ({ request }) => {
  const [image, calendar, page] = await Promise.all([
    request.get('/api/card/jazz'), request.get('/api/calendar/jazz'), request.get('/event/jazz')
  ])
  const preview = await page.text()
  expect(preview).toContain('Jazz in the Courtyard')
  expect(preview).not.toContain('Bringing my trumpet')
  expect(preview).not.toContain('Meet us behind the green door')
  expect(preview).not.toContain('Jazz in the Courtyard has a new host update.')
  await expect(image).toBeOK()
  expect(image.headers()['content-type']).toBe('image/png')
  const png = await image.body()
  expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([1200, 630])
  const event = await calendar.text()
  expect(event).toContain('DTSTART;TZID=Europe/Lisbon:')
  expect(event).toContain('SUMMARY:Jazz in the Courtyard')
  expect(event).not.toContain('Maya Costa')
  expect(event).not.toContain('Bringing my trumpet')
})

test('a shared event reveals consenting guests only in a scoped session, never its public HTML or calendar', async ({ request }) => {
  const id = 'first-wave'
  const event = await listing(request, 'maya', id)
  expect(event.goingList).toEqual({ ids: ['ines', 'rosa', 'theo'] })
  expect(event.guests).toEqual([])
  expect(event).not.toHaveProperty('rsvpSharing')

  for (const profile of ['tide', 'rally', 'team']) {
    const hidden = await listing(request, profile, id)
    expect(hidden).not.toHaveProperty('goingList')
    expect(hidden).not.toHaveProperty('rsvpSharing')
  }
  for (const path of [`/event/${id}`, '/host/tide', '/']) {
    expect(await (await request.get(path)).text()).not.toMatch(/goingList|rsvpSharing|sharingRevision/)
  }
  const file = await request.get(`/api/calendar/${id}`)
  await expect(file).toBeOK()
  expect(await file.text()).not.toMatch(/Inês Pinto|Rosa Serra|Theo Reis|ATTENDEE/)
})

test('the API rejects sharing for someone else or replaying an opt-in after the guest hid their name', async ({ request }) => {
  const command = create('public')
  const input = { ...command.input, guestListAudience: 'everyone' as const }
  const eventId = (await send(request, 'rally', { ...command, input })).eventId!
  await send(request, 'leo', { type: 'rsvp', eventId, active: true })
  const current = () => listing(request, 'leo', eventId)
  const share = sharingCommand(await current(), true)
  await send(request, 'leo', share)
  await send(request, 'leo', sharingCommand(await current(), false))

  const before = await view(request, 'leo')
  for (const data of [share, { ...sharingCommand(await current(), true), personId: 'nia' }]) {
    expect((await request.post('/api/session', { headers: actor('leo'), data })).status()).toBe(409)
  }
  expect((await view(request, 'leo')).sequence).toBe(before.sequence)
  expect((await listing(request, 'nia', eventId)).goingList).toEqual({ ids: [] })
})

test('even the default demo host’s private plans are absent from shared HTML and metadata', async ({ request }) => {
  const name = 'A surprise party for our teammates'
  const id = (await send(request, 'maya', create('private', name))).eventId!
  for (const path of [`/event/${id}`, '/', '/host/maya']) {
    const html = await (await request.get(path)).text()
    expect(html).not.toContain('Private tennis court')
    expect(html).not.toContain(name)
  }
  await send(request, 'maya', { type: 'cancel', eventId: id, revision: 1 })
})

test('a host link has public social metadata with no draft names or private conversation', async ({ request, baseURL }) => {
  const html = await (await request.get('/host/afterglow')).text()
  expect(html).toContain('property="og:title" content="Afterglow Social Club"')
  expect(html).toContain(`property="og:image" content="${baseURL}/photos/sunset.jpg"`)
  expect(html).not.toContain('Afterglow Turns Three')
  expect(html).not.toContain('Bringing my trumpet')
  expect(html).not.toContain('Rooftop jazz')
  expect(html).not.toContain('We’ll introduce you to the crew')
})

test('initial studio and review HTML carry no rosters, unpublished details or report content', async ({ request }) => {
  const name = 'A private studio rehearsal'
  const eventId = (await send(request, 'afterglow', create('private', name))).eventId!
  const details = 'Synthetic review evidence for one event'
  await send(request, 'leo', { type: 'report', eventId, reason: 'Wrong details or spam', details })

  for (const path of ['/studio', `/studio/events/${eventId}`, '/admin']) {
    const html = await (await request.get(path)).text()
    expect(html).not.toContain(name)
    expect(html).not.toContain('Private tennis court')
    expect(html).not.toContain('Leo Alves')
    expect(html).not.toContain(details)
  }

  const report = (await view(request, 'team')).reports.find(item => item.eventId === eventId)!
  expect(report.details).toBe(details)
  await send(request, 'team', { type: 'review', reportId: report.id, outcome: 'dismiss' })
  await send(request, 'afterglow', { type: 'cancel', eventId, revision: 1 })
})

test('invalid writes fail without changing state; local sessions require a demo identity', async ({ request }) => {
  const headers = actor('maya')
  const before = await view(request, 'maya')
  const denied = await Promise.all([
    request.get('/api/session'),
    request.get('/api/session', { headers: { ...headers, Origin: 'https://example.com' } }),
    request.post('/api/session', { headers, data: { type: 'cancel', eventId: 'jazz', revision: 1 } }),
    request.post('/api/session', { headers, data: { type: 'read', id: 'leo' } })
  ])
  for (const response of denied) expect(response.status()).toBe(409)
  expect(denied[1].headers()).not.toHaveProperty('access-control-allow-origin')
  const after = await view(request, 'maya')
  expect(after.sequence).toBe(before.sequence)
})

import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import { addDays, blockCommand, displayDate, guestCommand, localNow, newEvent, withdrawalCommand } from '@eventplace/core'

import { button, confirm, expo, listing, phone, refresh, send, view, visit } from './helpers'

const venue = 'Garden gate 14, yellow stairs'

async function privatePlan(request: APIRequestContext, draft = false) {
  const input = {
    ...newEvent(localNow(), 'Lisbon'), privacy: 'private' as const,
    title: 'Chess after lunch', venue, description: 'Meet at the blue bench.'
  }
  const actor = draft ? 'maya' : 'leo'
  const invitees = draft ? [] : ['maya']
  const created = await send(request, actor, { type: 'create', draft, dates: 1, invitees, input })

  return created.eventId!
}

async function refocus(page: Page) {
  await page.evaluate(() => window.dispatchEvent(new Event('focus')))
}

async function fullEvent(request: APIRequestContext, host: string, waiter: string) {
  const input = { ...newEvent(localNow(), 'Lisbon'), capacity: 1, title: 'Open court', venue: 'Court 3', description: 'Practice.' }
  const eventId = (await send(request, host, { type: 'create', input, dates: 1, invitees: [], draft: false })).eventId!
  await send(request, 'nia', { type: 'rsvp', eventId, active: true })
  await send(request, waiter, { type: 'rsvp', eventId, active: true })
  const withdraw = withdrawalCommand(await listing(request, 'nia', eventId))

  return { eventId, release: () => send(request, 'nia', withdraw) }
}

async function changeDuringConfirmation(page: Page, label: string, change: () => Promise<unknown>) {
  const api = '**/api/session'
  await page.route(api, async route => {
    if (route.request().method() === 'POST') await change()
    await route.continue()
  })
  const result = page.waitForResponse(response => response.url().endsWith('/api/session') && response.request().method() === 'POST')
  await page.getByRole('dialog').getByRole('button', { name: label, exact: true }).click()
  expect((await result).status()).toBe(409)
  await page.unrouteAll({ behavior: 'wait' })
}

async function reviewStatus(client: Page, label: string, focus: string, status: string) {
  const dialog = client.getByRole('dialog')
  await expect(dialog).toContainText(`· ${status}`)
  await expect(dialog.getByRole('alert')).toHaveText('This RSVP changed. Go back to review the latest status.')
  await expect(dialog.getByRole('button', { name: label, exact: true })).toBeDisabled()
  await button(client, 'Go back').click()
  await expect(dialog).toHaveCount(0)
  await expect(button(client, focus)).toBeFocused()
}

async function openBoth(page: Page, mobile: Page, path: string, action: string) {
  await mobile.setViewportSize(phone)
  await Promise.all([visit(page, path), visit(mobile, expo + path)])
  for (const client of [page, mobile]) {
    await button(client, action).click()
    await expect(client.getByRole('dialog')).toBeVisible()
  }
}

test('a waitlist withdrawal cannot give up a newly confirmed spot on either client', async ({ page, context, request }) => {
  const { eventId, release } = await fullEvent(request, 'rally', 'maya')
  const mobile = await context.newPage()
  await openBoth(page, mobile, `/event/${eventId}`, 'Leave waitlist')
  await changeDuringConfirmation(mobile, 'Leave waitlist', release)
  await refresh(page)
  for (const client of [page, mobile]) await reviewStatus(client, 'Leave waitlist', 'Leave event', 'Going')
  expect((await listing(request, 'maya', eventId)).status).toBe('going')

  await button(page, 'Leave event').click()
  await confirm(page, 'Leave event')
  expect((await listing(request, 'maya', eventId)).status).toBe('none')
})

test('hosts review a promoted guest again before removal on both clients', async ({ page, context, request }) => {
  const { eventId, release } = await fullEvent(request, 'maya', 'leo')
  const mobile = await context.newPage()
  await openBoth(page, mobile, `/manage/${eventId}`, 'Remove Leo Alves')
  await changeDuringConfirmation(page, 'Remove guest', release)
  await refresh(mobile)
  for (const client of [page, mobile]) {
    await reviewStatus(client, 'Remove guest', 'Remove Leo Alves', 'Going')
    await expect(button(client, 'Check in Leo Alves')).toBeVisible()
  }
  expect((await listing(request, 'leo', eventId)).status).toBe('going')

  await button(mobile, 'Remove Leo Alves').click()
  await expect(mobile.getByRole('dialog')).toContainText('lose access to the discussion')
  await confirm(mobile, 'Remove guest')
  expect((await listing(request, 'leo', eventId)).status).toBe('removed')
})

test('a private approval and a later check-in each require a new withdrawal decision', async ({ page, context, request }) => {
  const eventId = await privatePlan(request)
  const mobile = await context.newPage()
  await send(request, 'maya', { type: 'rsvp', active: true, eventId })
  await openBoth(page, mobile, `/event/${eventId}`, 'Withdraw request')

  for (const [action, label, status] of [
    ['approve', 'Withdraw request', 'Going'],
    ['check-in', 'Leave event', 'Checked in']
  ] as const) {
    await send(request, 'leo', guestCommand(await listing(request, 'leo', eventId), 'maya', action))
    for (const client of [page, mobile]) {
      await refresh(client)
      await reviewStatus(client, label, 'Leave event', status)
      await button(client, 'Leave event').click()
    }
  }
  expect(await listing(request, 'maya', eventId)).toMatchObject({ checkedIn: true, status: 'going', venue })
})

async function reviewBlock(client: Page, action: string, next: string, message: string) {
  await refresh(client)
  const dialog = client.getByRole('dialog')
  await expect(dialog).toContainText(`Tempo Livre · ${message}`)
  await expect(dialog.getByRole('alert')).toContainText('Your block settings changed.')
  await expect(dialog.getByRole('button', { name: action, exact: true })).toBeDisabled()
  await expect(dialog.getByRole('button', { name: next, exact: true })).toHaveCount(0)
  await button(client, 'Go back').click()
  await expect(button(client, next)).toBeFocused()
}

test('a block confirmation never turns into an unblock on another device', async ({ page, context, request }) => {
  const mobile = await context.newPage()
  const change = async () => send(request, 'maya', blockCommand((await view(request, 'maya')).me, 'tempo'))
  await openBoth(page, mobile, '/host/tempo', 'Block profile')
  await change()

  for (const client of [page, mobile]) {
    await reviewBlock(client, 'Block profile', 'Unblock', 'You’ve blocked this profile.')
    await button(client, 'Unblock').click()
    await expect(client.getByRole('dialog', { name: 'Unblock Tempo Livre?' })).toBeVisible()
  }
  expect((await view(request, 'maya')).me.blocked).toContain('tempo')
  await change()
  for (const client of [page, mobile]) {
    await reviewBlock(client, 'Unblock', 'Block profile', 'You haven’t blocked this profile.')
  }
  expect((await view(request, 'maya')).me.blocked).not.toContain('tempo')
})

test('blocked profiles have distinct actions and either client can unblock one', async ({ page, request }) => {
  const profiles = [['tempo', 'Tempo Livre'], ['norte', 'Clube Norte']]
  await page.setViewportSize({ width: 320, height: 844 })
  for (const [id, name] of profiles) {
    await visit(page, `/host/${id}`)
    await button(page, 'Block profile').click()
    await expect(page.getByRole('dialog', { name: `Block ${name}?` })).toBeVisible()
    await confirm(page, 'Block profile')
  }
  for (const [app, name] of [[expo, 'Tempo Livre'], ['', 'Clube Norte']]) {
    await visit(page, `${app}/profile`)
    await button(page, `Unblock ${name}`).click()
    await expect(page.getByRole('dialog', { name: `Unblock ${name}?` })).toBeVisible()
    await confirm(page, 'Unblock')
    await expect(button(page, `Unblock ${name}`)).toHaveCount(0)
  }
  expect((await view(request, 'maya')).me.blocked).toEqual([])
})

test('a failed first sync keeps profile inputs closed until saved interests arrive', async ({ page, request }) => {
  const { interests, interestsRevision = 1 } = (await view(request, 'maya')).me
  const saved = await send(request, 'maya', { type: 'interests', revision: interestsRevision, categories: ['Outdoors'] })
  await page.route('**/api/session', route => route.abort())
  await page.goto('/profile')
  await expect(button(page, 'Reconnect')).toBeVisible()
  await expect(button(page, 'Save interests')).toHaveCount(0)

  await page.unroute('**/api/session')
  await button(page, 'Reconnect').click()
  await expect(button(page, 'Outdoors')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Music')).toHaveAttribute('aria-pressed', 'false')
  await expect(button(page, 'Reconnect')).toHaveCount(0)
  await send(request, 'maya', { type: 'interests', revision: saved.session.me.interestsRevision!, categories: interests })
})

test('profile fields refresh on both clients and preserve drafts when another device edits the same profile', async ({ page, context, request }) => {
  const mobile = await context.newPage()
  await mobile.setViewportSize({ width: 320, height: 844 })
  await Promise.all([visit(page, '/profile'), visit(mobile, `${expo}/profile`)])
  await button(mobile, 'Edit profile').click()
  const details = (app: Page) => app.getByRole('textbox', { name: 'Bio', exact: true })
  const name = (app: Page) => app.getByRole('textbox', { name: 'Display name', exact: true })
  const original = (await view(request, 'maya')).me

  await details(page).fill('Draft on the web')
  await name(mobile).fill('Maya Demo')
  await button(mobile, 'Save profile').click()
  await expect(mobile.getByRole('dialog')).toHaveCount(0)
  await refresh(page)
  await expect(details(page)).toHaveValue('Draft on the web')
  await expect(button(page, 'Save profile')).toBeDisabled()
  await button(page, 'Discard edits and reload').click()
  await expect(name(page)).toHaveValue('Maya Demo')
  await expect(details(page)).toHaveValue(original.bio)

  await button(mobile, 'Edit profile').click()
  await details(mobile).fill('Draft on mobile')
  await name(page).fill(original.name)
  await button(page, 'Save profile').click()
  await expect(page.getByRole('heading', { name: original.name })).toBeVisible()
  await refresh(mobile)
  await expect(button(mobile, 'Save profile')).toBeDisabled()
  await expect(details(mobile)).toHaveValue('Draft on mobile')
  await button(mobile, 'Discard edits and reload').click()
  await expect(name(mobile)).toHaveValue(original.name)

  await name(mobile).fill('Maya Demo')
  await button(mobile, 'Save profile').click()
  await expect(mobile.getByRole('dialog')).toHaveCount(0)
  await refresh(page)
  await expect(name(page)).toHaveValue('Maya Demo')
  await name(page).fill(original.name)
  await button(page, 'Save profile').click()
  await expect(page.getByRole('heading', { name: original.name })).toBeVisible()
  expect((await view(request, 'maya')).me.bio).toBe(original.bio)
})

test('new interests sync to untouched forms while unsaved choices wait for an explicit reload', async ({ page, context, request }) => {
  const mobile = await context.newPage()
  await mobile.setViewportSize(phone)
  await Promise.all([visit(page, '/profile'), visit(mobile, `${expo}/profile`)])
  await button(mobile, 'Arts').click()
  await button(page, 'Outdoors').click()
  await button(page, 'Save interests').click()
  await expect(page.getByRole('status')).toContainText('Preferences saved.')
  await refresh(mobile)
  await expect(mobile.getByText(/Your interests changed elsewhere/)).toBeVisible()
  await expect(button(mobile, 'Save interests')).toBeDisabled()
  await button(mobile, 'Discard edits and reload').click()
  await button(mobile, 'Outdoors').click()
  await button(mobile, 'Save interests').click()
  await expect(mobile.getByText('Preferences saved.')).toBeVisible()
  await refresh(page)
  await expect(button(page, 'Outdoors')).toHaveAttribute('aria-pressed', 'false')
  expect((await view(request, 'maya')).me.interests).toEqual([])
})

test('offline hides a private address, reconnect checks removal and the guest can still report', async ({ page, context, request }) => {
  const eventId = await privatePlan(request)
  await send(request, 'maya', { type: 'rsvp', active: true, eventId })
  await send(request, 'leo', guestCommand(await listing(request, 'leo', eventId), 'maya', 'approve'))
  await visit(page, `/event/${eventId}`)
  await expect(page.getByText(venue)).toBeVisible()

  await context.setOffline(true)
  await expect(button(page, 'Reconnect')).toBeVisible()
  await expect(page.getByText(venue)).toHaveCount(0)
  await expect(page.getByText('Meet at the blue bench.')).toHaveCount(0)
  await expect(page.getByLabel('Comment', { exact: true })).toHaveCount(0)
  await send(request, 'leo', guestCommand(await listing(request, 'leo', eventId), 'maya', 'remove'))
  await context.setOffline(false)
  await expect(page.getByText('This event isn’t available')).toBeVisible()
  await expect(page.getByText(venue)).toHaveCount(0)

  await page.setViewportSize(phone)
  await visit(page, '/inbox')
  await button(page, 'Report event').first().click()
  await page.getByLabel('Details (optional)').fill('Synthetic former guest report')
  await button(page, 'Send report').click()
  await expect(page.getByRole('status')).toContainText('received')
  await visit(page, '/admin')
  const item = page.getByRole('article').filter({ hasText: 'Synthetic former guest report' })
  await expect(item).toContainText('Private event')
  await expect(item).not.toContainText('Chess after lunch')
  await item.getByRole('button', { name: 'Dismiss report' }).click()
  await confirm(page, 'Dismiss report')
  await expect(item).toHaveCount(0)
})

test('studio and review screens offer retry when their first request fails', async ({ page }) => {
  for (const [path, heading] of [['/studio', 'Your events'], ['/admin', 'Safety review']]) {
    await page.route('**/api/session', route => route.abort())
    await page.goto(path)
    await expect(button(page, 'Reconnect')).toBeVisible()
    await page.unroute('**/api/session')
    await button(page, 'Reconnect').click()
    await expect(page.getByRole('heading', { name: heading })).toBeVisible()
  }
})

test('either inbox can mark a declined invitation read while keeping reporting available', async ({ page, request }) => {
  const errors: string[] = []
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.setViewportSize({ width: 320, height: 844 })
  for (const app of ['', expo]) {
    const eventId = await privatePlan(request)
    await send(request, 'maya', withdrawalCommand(await listing(request, 'maya', eventId)))
    await visit(page, `${app}/inbox`)
    const receipt = button(page, 'Mark as read: This private invitation is no longer active.')
    await receipt.click()
    await expect(receipt).toHaveCount(0)
    await expect(button(page, 'Report event').first()).toBeVisible()
    await expect(page.getByText(venue)).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)

    const guest = await view(request, 'maya')
    expect(guest.notices.find(item => item.eventId === eventId)).toMatchObject({ read: true, kind: 'access-ended' })
    expect(guest.events.some(item => item.id === eventId)).toBe(false)
  }
  expect(errors).toEqual([])
})

test('a second editor keeps unsaved text and can explicitly reload the newer Expo draft', async ({ page, context, request }) => {
  const eventId = await privatePlan(request, true)
  await visit(page, `/manage/${eventId}`)
  await button(page, 'Edit event').click()
  await page.getByLabel('Venue').fill('Unsaved changes on desktop')

  const mobile = await context.newPage()
  await mobile.setViewportSize(phone)
  await visit(mobile, `${expo}/create?edit=${eventId}`)
  await mobile.getByLabel('Venue', { exact: true }).fill('New garden entrance')
  await button(mobile, 'Save changes').click()
  await expect(mobile.getByText(/New garden entrance/)).toBeVisible()
  await refocus(page)

  await expect(page.getByText('This event changed while you were editing.')).toBeVisible()
  await expect(page.getByLabel('Venue')).toHaveValue('Unsaved changes on desktop')
  await expect(button(page, 'Save changes')).toHaveCount(0)
  await button(page, 'Discard edits and reload').click()
  await expect(page.getByLabel('Venue')).toHaveValue('New garden entrance')
  await page.getByLabel('Event name').fill('Chess and backgammon')
  await button(page, 'Save changes').click()
  await expect(page.getByRole('heading', { name: 'Chess and backgammon' })).toBeVisible()
  const result = (await view(request, 'maya')).events.find(event => event.id === eventId)
  expect(result).toMatchObject({ revision: 3, state: 'draft', venue: 'New garden entrance' })
})

async function reopenConfirmation(client: Page, action: string, label: string, title: string) {
  await refresh(client)
  const dialog = client.getByRole('dialog')
  const confirmation = dialog.getByRole('button', { name: label, exact: true })
  await expect(dialog).toContainText('This event changed.')
  await expect(confirmation).toBeDisabled()
  await button(client, 'Go back').click()
  await expect(dialog).toHaveCount(0)

  await button(client, action).click()
  await expect(dialog).toContainText(title)
  await expect(confirmation).toBeEnabled()
}

for (const draft of [true, false]) {
  const action = draft ? 'Delete draft' : 'Cancel event'
  const label = draft ? 'Delete draft' : 'Yes, cancel event'

  test(`${action} requires a fresh confirmation on both clients after an event changes`, async ({ page, context, request }) => {
    const input = { ...newEvent(localNow(), 'Lisbon'), title: 'Chess club', venue: 'Park', description: 'Bring a board.' }
    const eventId = (await send(request, 'maya', { type: 'create', input, draft, dates: 1, invitees: [] })).eventId!
    const mobile = await context.newPage()
    await mobile.setViewportSize({ width: 320, height: 844 })
    const clients = [page, mobile]
    await Promise.all(clients.map(async (client, index) => {
      await visit(client, `${index ? expo : ''}/manage/${eventId}`)
      await button(client, action).click()
      await expect(client.getByRole('dialog')).toContainText(input.title)
    }))

    const updated = { ...input, title: 'Evening chess' }
    await send(request, 'maya', { type: 'edit', eventId, revision: 1, input: updated })
    await Promise.all(clients.map(client => reopenConfirmation(client, action, label, updated.title)))

    await confirm(mobile, label)
    await refresh(page)
    await expect(page.getByRole('dialog')).toHaveCount(0)
    const event = (await view(request, 'maya')).events.find(item => item.id === eventId)
    if (draft) expect(event).toBeUndefined()
    else expect(event?.state).toBe('cancelled')
  })
}

test('safety review cannot cancel a rescheduled event until the reviewer sees the new listing', async ({ page, request }) => {
  const input = { ...newEvent(localNow(), 'Lisbon'), title: 'Chess in the park', venue: 'Park', description: 'Bring a board.' }
  const eventId = (await send(request, 'rally', { type: 'create', input, draft: false, dates: 1, invitees: [] })).eventId!
  await send(request, 'maya', { type: 'rsvp', eventId, active: true })
  await send(request, 'maya', { type: 'report', eventId, reason: 'Wrong details or spam', details: 'Check the day.' })
  await page.setViewportSize({ width: 320, height: 844 })
  await visit(page, '/admin')
  const card = page.getByRole('article').filter({ hasText: 'Check the day.' })
  const cancel = card.getByRole('button', { name: 'Cancel event', exact: true })
  await cancel.click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText(input.title)

  const updated = { ...input, title: 'Riverside chess', start: addDays(input.start, 1) }
  await changeDuringConfirmation(page, 'Cancel event', () =>
    send(request, 'rally', { type: 'edit', eventId, revision: 1, input: updated }))
  await expect(dialog.getByRole('alert')).toContainText('This event changed.')
  await expect(dialog.getByRole('button', { name: 'Cancel event' })).toBeDisabled()
  expect((await listing(request, 'maya', eventId)).state).toBe('published')
  await button(page, 'Go back').click()
  await expect(cancel).toBeFocused()
  await expect(card.getByRole('heading')).toHaveText(updated.title)
  await expect(card).toContainText(`Reported as “${input.title}”`)
  await cancel.click()
  await expect(dialog).toContainText(`${updated.title} · ${displayDate(updated.start)}`)
  await confirm(page, 'Cancel event')
  await expect(card).toHaveCount(0)
  expect((await listing(request, 'maya', eventId)).state).toBe('cancelled')
  const notices = (await view(request, 'maya')).notices.filter(item => item.eventId === eventId && item.title.includes('was cancelled'))
  expect(notices).toHaveLength(1)
})

test('a report keeps only the guest’s notes when a private discussion disappears during a disconnect', async ({ page, request }) => {
  const eventId = await privatePlan(request)
  const body = 'Synthetic host instructions for the Chess group'
  await send(request, 'leo', { type: 'post', eventId, kind: 'update', body })
  await send(request, 'maya', { type: 'rsvp', eventId, active: true })
  await send(request, 'leo', guestCommand(await listing(request, 'leo', eventId), 'maya', 'approve'))
  await visit(page, `/event/${eventId}`)
  await expect(page.getByText(body)).toBeVisible()
  await button(page, 'Report').click()
  const dialog = page.getByRole('dialog')
  const details = dialog.getByLabel('Details (optional)')
  await details.fill('My draft')

  await page.route('**/api/session', route => route.abort())
  await refocus(page)
  await expect(dialog.getByRole('button', { name: 'Reconnect' })).toBeVisible()
  await expect(button(page, 'Send report')).toBeDisabled()
  await expect(details).toHaveValue('My draft')
  await expect(page.getByText(venue)).toHaveCount(0)
  await expect(page.getByText(body)).toHaveCount(0)
  await send(request, 'leo', guestCommand(await listing(request, 'leo', eventId), 'maya', 'remove'))
  await page.unroute('**/api/session')
  await dialog.getByRole('button', { name: 'Reconnect' }).click()
  await expect(dialog).toContainText('This post is no longer available.')
  await expect(button(page, 'Send report')).toBeDisabled()
  await expect(details).toHaveValue('My draft')
  await page.keyboard.press('Escape')
  await expect(page.getByText('This event isn’t available')).toBeVisible()
  await expect(page.getByText(body)).toHaveCount(0)
})

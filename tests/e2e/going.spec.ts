import { expect, test, type APIRequestContext, type Page } from '@playwright/test'

import {
  addMinutes, editableEvent, guestCommand, localNow, newEvent, people, profilePath, sharingCommand, type GuestListAudience
} from '@eventplace/core'

import { button, confirm, expo, listing, phone, refresh, send, view, visit } from './helpers'

const compact = { width: 320, height: 640 }
const title = 'Chess at the garden gate'
const preview = (page: Page) => page.getByRole('button', { name: /^Who’s going/ })
const toggle = (page: Page) => page.getByLabel(/^Show me as going/)
const warning = 'Changing this clears the shared list. Guests must opt in again.'

async function create(request: APIRequestContext, guestListAudience: GuestListAudience, host = 'afterglow') {
  const input = {
    ...newEvent(localNow(), 'Lisbon'), title,
    venue: 'The garden', description: 'Bring a board.', guestListAudience
  }
  const event = await send(request, host, { type: 'create', dates: 1, invitees: [], draft: false, input })

  return event.eventId!
}

async function joinAndShare(request: APIRequestContext, eventId: string, id: string) {
  await send(request, id, { type: 'rsvp', eventId, active: true })
  await send(request, id, sharingCommand(await listing(request, id, eventId), true))
}

async function changeAudience(page: Page, from: string, to: string) {
  await button(page, `Who’s going: ${from}`).click()
  await expect(button(page, 'Save visibility')).toBeDisabled()
  await button(page, to).click()
  if (from !== 'Host only') await expect(page.getByText(warning)).toBeVisible()
  await button(page, 'Save visibility').click()
  await expect(button(page, `Who’s going: ${to}`)).toBeFocused()
}

test('Studio changes the audience while a guest is looking, leaving the operational guest list intact', async ({ page, context, request }) => {
  const eventId = await create(request, 'confirmed')
  await joinAndShare(request, eventId, 'leo')
  const studio = await context.newPage()
  await studio.setViewportSize(compact)
  await Promise.all([visit(page, `/event/${eventId}`), visit(studio, `/studio/events/${eventId}`)])
  await expect(preview(page)).toHaveCount(0)
  await button(page, 'I’m going').click()
  await expect(toggle(page)).not.toBeChecked()
  await preview(page).click()
  await expect(page.getByRole('dialog').getByText('Leo Alves')).toBeVisible()

  await changeAudience(studio, 'Confirmed guests', 'Everyone on Eventplace')
  await refresh(page)
  await expect(page.getByRole('dialog').getByText('Leo Alves')).toHaveCount(0)
  await expect(page.getByRole('dialog').getByText('No names shared yet.')).toBeVisible()
  await changeAudience(studio, 'Everyone on Eventplace', 'Host only')
  await refresh(page)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(preview(page)).toHaveCount(0)
  await expect(toggle(page)).toHaveCount(0)
  await expect(button(studio, 'Check in Leo Alves')).toBeVisible()
  await expect(button(studio, 'Check in Maya Costa')).toBeVisible()
})

test('opt-in and opt-out stay focused and sync between Expo and web without changing the RSVP', async ({ page, context, request }) => {
  const eventId = await create(request, 'everyone')
  const mobile = await context.newPage()
  await mobile.setViewportSize(compact)
  await Promise.all([visit(page, `/event/${eventId}`), visit(mobile, `${expo}/event/${eventId}`)])
  await expect(toggle(page)).toHaveCount(0)
  await button(mobile, 'I’m going').click()
  await expect(toggle(mobile)).not.toBeChecked()
  await expect(mobile.getByText(/Share your name, photo and profile link with everyone on Eventplace/)).toBeVisible()
  const target = await toggle(mobile).boundingBox()
  expect(target?.height).toBeGreaterThanOrEqual(44)
  expect(target?.width).toBeGreaterThanOrEqual(44)
  await refresh(page)

  await toggle(page).press('Space')
  await expect(toggle(page)).toBeChecked()
  await expect(toggle(page)).toBeFocused()
  expect((await listing(request, 'nia', eventId)).goingList).toEqual({ ids: ['maya'] })
  await refresh(mobile)
  await expect(toggle(mobile)).toBeChecked()
  await toggle(mobile).press('Space')
  await expect(toggle(mobile)).not.toBeChecked()
  await expect(toggle(mobile)).toBeFocused()
  await refresh(page)
  await expect(toggle(page)).not.toBeChecked()
  await expect(button(page, 'Leave event')).toBeVisible()
  expect((await listing(request, 'nia', eventId)).goingList).toEqual({ ids: [] })
})

async function openGuestProfile(page: Page, id: 'maya' | 'leo') {
  const url = new URL(profilePath(id), page.url())
  await page.getByRole('dialog').getByText(people[id], { exact: true }).click()
  await expect(page).toHaveURL(url.href)
  await expect(page.getByText('Hosting', { exact: true })).toBeVisible()
  await expect(page.getByText(title).filter({ visible: true })).toHaveCount(0)
}

async function openBothLists(page: Page, mobile: Page, request: APIRequestContext) {
  const eventId = await create(request, 'confirmed')
  await joinAndShare(request, eventId, 'maya')
  await joinAndShare(request, eventId, 'leo')
  await mobile.setViewportSize(compact)
  await visit(mobile, `${expo}/profile`)
  await button(mobile, 'Leo Alves').click()
  await expect(button(mobile, 'Upcoming')).toBeVisible()

  await Promise.all([visit(page, `/event/${eventId}`), visit(mobile, `${expo}/event/${eventId}`)])
  for (const client of [page, mobile]) await preview(client).click()
  return eventId
}

test('a guest profile shows hosted events and blocking hides both guests from each other’s lists', async ({ page, context, request }) => {
  const mobile = await context.newPage()
  const eventId = await openBothLists(page, mobile, request)
  await openGuestProfile(page, 'leo')
  const dialog = mobile.getByRole('dialog')
  await expect(dialog.getByText('Maya Costa')).toBeVisible()

  await button(page, 'Block profile').click()
  await confirm(page, 'Block profile')
  await refresh(mobile)
  await expect(dialog.getByText('Maya Costa')).toHaveCount(0)
  await expect(dialog.getByText('Leo Alves')).toBeVisible()
  expect((await listing(request, 'maya', eventId)).goingList?.ids).toEqual(['maya'])

  await button(page, 'Unblock').click()
  await confirm(page, 'Unblock')
  await refresh(mobile)
  await openGuestProfile(mobile, 'maya')
  await expect(mobile.getByText('Public profile')).toBeVisible()
  await visit(mobile, mobile.url())
  await expect(mobile.getByText('Maya Costa')).toBeVisible()
  await expect(mobile.getByText(title)).toHaveCount(0)
})

test('both editors reset public sharing on invite-only plans and keep duplicates host only', async ({ page, request }) => {
  await page.setViewportSize(compact)
  for (const app of ['', expo]) {
    await visit(page, `${app}/create`)
    await expect(button(page, 'Host only')).toHaveAttribute('aria-pressed', 'true')
    await button(page, 'Everyone on Eventplace').click()
    await button(page, 'Invite only').click()
    await expect(button(page, 'Everyone on Eventplace')).toHaveCount(0)
    await expect(button(page, 'Host only')).toHaveAttribute('aria-pressed', 'true')
    await button(page, 'Confirmed guests').click()
    await page.getByLabel('Event name', { exact: true }).fill('Garden birthday dinner')
    await page.getByLabel('About this event', { exact: true }).fill('Bring something to share.')
    await page.getByLabel('Venue', { exact: true }).fill('Fictional courtyard')
    await button(page, 'Publish event').click()
    await expect(button(page, 'Who’s going: Confirmed guests')).toBeVisible()
    const eventId = page.url().split('/').at(-1)!
    const event = await listing(request, 'maya', eventId)
    expect(event).toMatchObject({ guestListAudience: 'confirmed', privacy: 'private' })
    await button(page, 'Edit event').click()
    await expect(button(page, 'Confirmed guests')).toHaveAttribute('aria-pressed', 'true')
    await expect(button(page, 'Everyone on Eventplace')).toHaveCount(0)
    await visit(page, `${app}/create?duplicate=${eventId}`)
    await expect(button(page, 'Host only')).toHaveAttribute('aria-pressed', 'true')
    await expect(button(page, 'Everyone on Eventplace')).toHaveCount(0)
  }
})

test('a personal host changing visibility on Expo invalidates a second, open editor', async ({ page, context, request }) => {
  const eventId = await create(request, 'host', 'maya')
  const mobile = await context.newPage()
  await mobile.setViewportSize(phone)
  await Promise.all([visit(page, `/manage/${eventId}`), visit(mobile, `${expo}/manage/${eventId}`)])
  await button(page, 'Who’s going: Host only').click()
  await button(page, 'Everyone on Eventplace').click()
  await changeAudience(mobile, 'Host only', 'Confirmed guests')
  await refresh(page)
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('alert')).toContainText('Close and reopen')
  await expect(button(page, 'Save visibility')).toBeDisabled()
  await button(page, 'Close').click()
  await expect(button(page, 'Who’s going: Confirmed guests')).toBeFocused()
  await changeAudience(page, 'Confirmed guests', 'Host only')
  await refresh(mobile)
  await expect(button(mobile, 'Who’s going: Host only')).toBeVisible()
})

test('Studio can switch off sharing in the full editor after the start time without moving the event', async ({ page, request }) => {
  const eventId = await create(request, 'everyone')
  await joinAndShare(request, eventId, 'leo')
  const session = await view(request, 'afterglow')
  const event = session.events.find(item => item.id === eventId)!
  session.now = addMinutes(event.start, 10)
  await page.route('**/api/session', route =>
    route.request().method() === 'GET' ? route.fulfill({ json: { session } }) : route.continue())
  await visit(page, `/studio/events/${eventId}`)
  await button(page, 'Edit event').click()
  await button(page, 'Host only').click()
  await expect(page.getByText(warning)).toBeVisible()
  const start = page.getByLabel('Start · Lisbon time')
  await expect(start).toHaveValue(event.start)
  expect(await start.evaluate(field => field.matches(':valid'))).toBe(true)
  await button(page, 'Save changes').click()
  await expect(button(page, 'Who’s going: Host only')).toBeVisible()
  const guest = await listing(request, 'leo', eventId)
  expect(guest).toMatchObject({ start: event.start, status: 'going', guestListAudience: 'host' })
  expect(guest).not.toHaveProperty('goingList')
})

test('a stale opt-in cannot publish a guest to a wider audience during a save', async ({ page, request }) => {
  const eventId = await create(request, 'confirmed')
  await send(request, 'maya', { type: 'rsvp', eventId, active: true })
  await visit(page, `/event/${eventId}`)
  await expect(toggle(page)).toHaveAccessibleDescription(/current and future confirmed guests/)
  const event = await listing(request, 'afterglow', eventId)
  const input = { ...editableEvent(event), guestListAudience: 'everyone' as const }
  await page.route('**/api/session', async route => {
    if (route.request().method() === 'POST') {
      await send(request, 'afterglow', { type: 'edit', input, eventId, revision: event.revision })
    }
    await route.continue()
  })
  const result = page.waitForResponse(res => res.url().endsWith('/api/session') && res.request().method() === 'POST')
  await toggle(page).click()
  expect((await result).status()).toBe(409)
  await expect(toggle(page)).toHaveAccessibleDescription(/everyone on Eventplace/)
  await expect(toggle(page)).not.toBeChecked()
  expect((await listing(request, 'leo', eventId)).goingList).toEqual({ ids: [] })
})

test('a failed sync drops an open list and rechecks membership before showing names again', async ({ page, context, request }) => {
  const eventId = await create(request, 'confirmed')
  await joinAndShare(request, eventId, 'leo')
  await send(request, 'maya', { type: 'rsvp', eventId, active: true })
  const mobile = await context.newPage()
  await mobile.setViewportSize(compact)
  await Promise.all([visit(page, `/event/${eventId}`), visit(mobile, `${expo}/event/${eventId}`)])
  for (const client of [page, mobile]) {
    await preview(client).click()
    await expect(client.getByRole('dialog').getByText('Leo Alves')).toBeVisible()
  }
  await context.setOffline(true)
  await mobile.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await expect(button(page, 'Reconnect')).toBeVisible()
  await expect(button(mobile, 'Offline · Tap to reconnect')).toBeVisible()
  for (const client of [page, mobile]) {
    await expect(client.getByRole('dialog')).toHaveCount(0)
    await expect(preview(client)).toHaveCount(0)
    await expect(toggle(client)).toHaveCount(0)
  }

  const host = await listing(request, 'afterglow', eventId)
  await send(request, 'afterglow', guestCommand(host, 'maya', 'remove'))
  await context.setOffline(false)
  await refresh(mobile)
  for (const client of [page, mobile]) {
    await expect(client.getByText('Registration closed')).toBeVisible()
    await expect(preview(client)).toHaveCount(0)
    await expect(client.getByText('Leo Alves')).toHaveCount(0)
  }
})

import { expect, test, type Page } from '@playwright/test'

import { button, confirm, expo, link, refresh, send, view, visit } from './helpers'

const compact = { width: 320, height: 844 }

async function companyPage(page: Page, name: string) {
  await visit(page, '/studio')
  await button(page, 'Afterglow Social Club, switch organizer').click()
  await button(page, name).click()
  await expect(button(page, `${name}, switch organizer`)).toBeVisible()
  await link(page, 'Company page').click()
  await expect(page).toHaveURL(/\/studio\/profile$/)
}

async function postAnnouncement(page: Page, text: string, editing = false) {
  await button(page, editing ? 'Edit announcement' : 'Write announcement').click()
  const publish = button(page, editing ? 'Publish changes' : 'Publish announcement')
  await expect(publish).toBeDisabled()
  await page.getByRole('textbox', { name: /^Announcement/ }).fill(text)
  await publish.click()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByText(text, { exact: true })).toBeVisible()
}

test('studio announcements reach both profiles and Following without inbox alerts', async ({ page, context, request }) => {
  const guest = await context.newPage()
  await guest.setViewportSize(compact)
  const before = (await view(request, 'maya')).notices
  const first = 'Our club has loaner rackets for the first ten arrivals.'
  const next = 'Pick up a free loaner racket at the club desk.'
  await companyPage(page, 'Rally Club')
  await postAnnouncement(page, first)

  await visit(guest, `${expo}/host/rally`)
  await expect(guest.getByText(first)).toBeVisible()
  await button(guest, 'Follow').click()
  await expect(button(guest, 'Following')).toBeVisible()
  await postAnnouncement(page, next, true)
  for (const app of ['', expo]) {
    await visit(guest, `${app}/plans?tab=following`)
    await expect(guest.getByText(next)).toBeVisible()
    await expect(guest.getByText(first)).toHaveCount(0)
    await expect(button(guest, 'Report announcement')).toBeVisible()
    expect(await guest.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(compact.width)
  }
  expect((await view(request, 'maya')).notices).toEqual(before)
  await page.setViewportSize(compact)
  await button(page, 'Remove announcement').click()
  await button(page, 'Go back').click()
  await expect(button(page, 'Remove announcement')).toBeFocused()
  await button(page, 'Remove announcement').click()
  await confirm(page, 'Remove announcement')
  await visit(guest, '/host/rally')
  await expect(button(guest, 'Report announcement')).toHaveCount(0)
  await button(guest, 'Following').click()
  await expect(button(guest, 'Follow')).toBeVisible()
})

test('a replaced announcement keeps drafts and disables stale reporting, editing and moderation', async ({ page, context, request }) => {
  const club = 'Atelier Lado B'
  const message = 'Firing the kiln next Friday.'
  const edited = 'New firing date: Saturday.'
  await companyPage(page, club)
  await postAnnouncement(page, message)
  await button(page, 'Edit announcement').click()
  const editor = page.getByRole('textbox', { name: /^Announcement/ })
  await editor.fill('My unsaved copy')

  const guest = await context.newPage()
  await visit(guest, '/host/atelier')
  await button(guest, 'Report announcement').click()
  await guest.getByLabel('Details (optional)').fill('Synthetic announcement review')
  await button(guest, 'Send report').click()
  await expect(guest.getByRole('status')).toContainText('received')
  await button(guest, 'Report announcement').click()
  await guest.getByLabel('Details (optional)').fill('A second draft')
  const team = await context.newPage()
  await visit(team, '/admin')
  await expect(team.getByRole('article').filter({ hasText: message })).toContainText(`Announcement · ${club}`)
  await expect(button(team, 'Cancel event')).toHaveCount(0)
  await button(team, 'Remove post').click()
  await expect(team.getByRole('dialog')).toContainText(message)

  const previousId = (await view(request, 'atelier')).announcements.atelier.id
  await send(request, 'atelier', { type: 'publishAnnouncement', body: edited, previousId })
  await Promise.all([page, guest, team].map(refresh))
  await expect(editor).toHaveValue('My unsaved copy')
  await expect(button(page, 'Publish changes')).toBeDisabled()
  await expect(button(guest, 'Send report')).toBeDisabled()
  await expect(guest.getByLabel('Details (optional)')).toHaveValue('A second draft')
  await expect(team.getByRole('dialog').getByRole('button', { name: 'Remove post' })).toBeDisabled()
  await button(team, 'Go back').click()
  await expect(button(team, 'Remove post')).toHaveCount(0)
  await button(team, 'Dismiss report').click()
  await confirm(team, 'Dismiss report')
  await guest.keyboard.press('Escape')
  await expect(guest.getByText(edited)).toBeVisible()
  expect((await view(request, 'maya')).announcements.atelier.body).toBe(edited)
})

test('Expo fan reports have limited evidence, a human removal and individual, unlinked receipts', async ({ page, context, request }) => {
  const title = 'Which walk should we try this month?'
  await send(request, 'outside', { type: 'ask', question: title, options: ['Sunrise loop', 'Forest route'] })
  await page.setViewportSize(compact)
  await visit(page, `${expo}/host/outside`)
  await button(page, 'Report question').click()
  const dialog = page.getByRole('dialog', { name: 'Tell us what happened' })
  await expect(dialog).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Report question')).toBeFocused()
  await button(page, 'Report question').click()
  await button(page, 'Private information').click()
  await page.getByLabel('Details (optional)').fill('Fictional fan vote review')
  await button(page, 'Send report').click()
  await expect(dialog).toHaveCount(0)
  const report = (await view(request, 'team')).reports.find(item => item.details === 'Fictional fan vote review')!
  expect(report).not.toHaveProperty('reporter')
  expect(report.excerpt).toBe(`${title}\nSunrise loop\nForest route`)

  const team = await context.newPage()
  await team.setViewportSize(compact)
  await visit(team, '/admin')
  const item = team.getByRole('article').filter({ hasText: title })
  await expect(item).toContainText('Fan vote · Bons Dias')
  await expect(item).toContainText('Private information')
  await expect(item.getByRole('button', { name: 'Cancel event' })).toHaveCount(0)
  await item.getByRole('button', { name: 'Remove post' }).click()
  await confirm(team, 'Remove post')
  await visit(page, `${expo}/host/outside`)
  await expect(button(page, 'Report question')).toHaveCount(0)
  const id = report.id.slice(0, 6)
  await visit(page, `${expo}/inbox`)
  const complete = button(page, `Mark as read: Review of report ${id} is complete.`)
  await complete.click()
  await expect(complete).toHaveCount(0)
  await visit(page, '/inbox')
  await expect(page.getByRole('link', { name: new RegExp(id) })).toHaveCount(0)
  await expect(button(page, `Mark as read: Report ${id} received. Only the review team sees it.`)).toBeVisible()
  await companyPage(team, 'Bons Dias')
  await visit(team, '/studio/inbox')
  const result = button(team, 'Mark as read: The review team removed your public question.')
  await result.click()
  await expect(result).toHaveCount(0)
  await expect(team.getByText(/Maya|Fictional fan vote review/)).toHaveCount(0)
})

test('both clients keep a report draft through replacement and removal without attaching it to another post', async ({ page, context, request }) => {
  const pages = [page, await context.newPage()]
  const before = (await view(request, 'team')).reports
  const publish = { type: 'publishAnnouncement', body: 'Look for the striped flag.' } as const
  const first = await send(request, 'norte', publish)
  await Promise.all(pages.map(async (guest, index) => {
    await guest.setViewportSize(compact)
    await guest.emulateMedia({ reducedMotion: 'no-preference' })
    await visit(guest, `${index ? expo : ''}/host/norte`)
    await button(guest, 'Report announcement').click()
    await expect(guest.getByRole('dialog', { name: 'Tell us what happened' })).toBeVisible()
    await guest.getByLabel('Details (optional)').fill('My unsent report')
  }))

  const previousId = first.session.announcements.norte.id
  const next = await send(request, 'norte', { ...publish, previousId, body: 'Look for the blue flag.' })
  await Promise.all(pages.map(guest => checkDraft(guest, 'This post changed.')))
  await send(request, 'norte', { type: 'removeAnnouncement', announcementId: next.session.announcements.norte.id })
  await Promise.all(pages.map(guest => checkDraft(guest, 'This post is no longer available.')))

  await send(request, 'norte', { type: 'ask', question: 'Where should we go?', options: ['Market', 'River'] })
  for (const guest of pages) {
    await guest.keyboard.press('Escape')
    await expect(guest.getByRole('dialog')).toHaveCount(0)
    await refresh(guest)
    await expect(button(guest, 'Report announcement')).toHaveCount(0)
    await button(guest, 'Report question').click()
    await expect(guest.getByLabel('Details (optional)')).toHaveValue('')
    await expect(button(guest, 'Send report')).toBeEnabled()
  }
  expect((await view(request, 'team')).reports).toEqual(before)
})

async function checkDraft(guest: Page, message: string) {
  await refresh(guest)
  await expect(guest.getByText(message, { exact: false })).toBeVisible()
  await expect(button(guest, 'Send report')).toBeDisabled()
  await expect(guest.getByLabel('Details (optional)')).toHaveValue('My unsent report')
}

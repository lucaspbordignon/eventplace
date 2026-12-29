import { expect, test } from '@playwright/test'

import { displayDay } from '@eventplace/core'

import { button, confirm, expo, link, phone, view, visit } from './helpers'

test('both discovery screens show each feature once and filter by a matching calendar day', async ({ page, request }) => {
  const jazz = (await view(request, 'maya')).events.find(event => event.id === 'jazz')!
  await page.setViewportSize(phone)
  for (const app of ['', expo]) {
    await visit(page, app + '/')
    await button(page, 'Next featured event').click()
    await expect(button(page, 'Save First Wave Surf Club')).toHaveCount(1)
    await expect(button(page, 'Save Sunset Sessions')).toHaveCount(1)
    await button(page, 'Any date').click()
    await button(page, displayDay(jazz.start, 'date')).click()
    await expect(button(page, displayDay(jazz.start))).toBeVisible()
    await expect(button(page, 'Unsave Jazz in the Courtyard')).toBeVisible()
    await expect(button(page, 'Save Sunset Sessions')).toHaveCount(0)
    await button(page, 'Clear all').click()
    await expect(button(page, 'Any date')).toBeVisible()
  }
})

test('search, filters and saving work at phone width without an RSVP', async ({ page, request }) => {
  await page.setViewportSize(phone)
  await visit(page, '/')
  await button(page, 'Choose city, Lisbon').click()
  await button(page, 'Porto').click()
  await expect(page.getByRole('link', { name: /Golden Hour Photo Walk/ })).toBeVisible()
  await page.getByRole('searchbox').fill('bolhao')
  await page.getByRole('link', { name: /Market Morning/ }).click()
  await expect(page.getByRole('heading', { name: 'Market Morning' })).toBeVisible()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'Discover' }).click()
  await expect(page.getByRole('searchbox')).toHaveValue('bolhao')
  await expect(button(page, 'Choose city, Porto')).toBeVisible()
  await button(page, 'Filters').click()
  await button(page, 'Evening').click()
  await button(page, 'Show 0 events').click()
  await expect(button(page, 'Clear filters')).toBeVisible()
  await button(page, 'Clear filters').click()
  await button(page, 'Save Market Morning').click()
  await expect(button(page, 'Unsave Market Morning')).toBeVisible()
  await link(page, 'Saved').click()
  await page.getByRole('link', { name: /Market Morning/ }).click()
  await expect(button(page, 'I’m going')).toBeVisible()
  expect((await view(request, 'leo')).me.saved).not.toContain('porto-market')
})

test('search opens an organizer directly and keeps the query on return in both apps', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  for (const app of ['', expo]) {
    await visit(page, `${app}/`)
    const search = page.getByLabel('Search events or hosts')
    const host = app ? button(page, 'Atelier Lado B') : link(page, 'Atelier Lado B')
    await search.fill('kiln')
    await expect(page.getByText('No matching dates')).toBeVisible()
    await expect(host).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await host.click()
    await expect(page).toHaveURL(/\/host\/atelier$/)
    await expect(button(page, 'Follow')).toBeVisible()
    await expect(button(page, 'Save Paint Your Postcard')).toBeVisible()
    await page.goBack()
    await expect(search).toHaveValue('kiln')
    await button(page, 'Clear search').click()
    await expect(host).toHaveCount(0)
    await expect(button(page, 'Next featured event')).toBeVisible()
  }
})

test('a public share link reveals no RSVP; a personal plan opens in invite-only mode', async ({ page, baseURL }) => {
  await visit(page, '/event/jazz')
  await button(page, 'Share event').click()
  await expect(page.getByLabel('Event link')).toHaveValue(`${baseURL}/event/jazz`)
  await link(page, 'Make a private plan with friends').click()
  await expect(page.getByRole('heading', { name: 'Make a private plan' })).toBeVisible()
  await expect(button(page, 'Invite only')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Everyone')).toBeDisabled()
  await expect(page.getByLabel('Venue')).toHaveValue('')
  await expect(page.getByLabel('Event name')).toHaveValue('Meet up for Jazz in the Courtyard')
})

test('organizers and guests can share the same public profile without RSVP, vote or tracking data', async ({ page, baseURL }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  const url = `${baseURL}/host/afterglow`
  for (const path of ['/studio/profile', '/host/afterglow', `${expo}/host/afterglow`]) {
    await visit(page, path)
    await button(page, 'Share profile').click()
    if (path.startsWith(expo)) await expect(page.getByText(url, { exact: true })).toBeVisible()
    else await expect(page.getByLabel('Profile link')).toHaveValue(url)

    await expect(page.getByText('Only public events appear on this profile.')).toBeVisible()
    await expect(page.getByText(/Make a private plan|Download invitation/)).toHaveCount(0)
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320)
    await button(page, 'Close').click()
  }
})

test('opening an invitation reads only that notice, then Expo can clear the remaining updates', async ({ page, request }) => {
  await page.setViewportSize({ width: 320, height: 844 })
  await visit(page, '/inbox')
  const invitation = page.getByRole('link', { name: /You have a private invitation/ })
  await expect(invitation).toContainText('Unread')
  await expect(page.getByText(/Nia’s Birthday Picnic|yellow courtyard/)).toHaveCount(0)
  await invitation.click()
  await expect(page.getByRole('heading', { name: 'Nia’s Birthday Picnic' })).toBeVisible()
  await expect(button(page, 'Request to join')).toBeVisible()
  await expect(page.getByText(/yellow courtyard/)).toHaveCount(0)
  await expect(button(page, 'Share event')).toHaveCount(0)

  await visit(page, `${expo}/inbox`)
  const entry = page.getByRole('button', { name: /You have a private invitation/ })
  await expect(entry).not.toContainText('Unread')
  await expect(page.getByRole('button', { name: /Jazz in the Courtyard has a new host update/ })).toContainText('Unread')
  await button(page, 'Mark all read').click()
  await expect(button(page, 'Mark all read')).toHaveCount(0)
  expect((await view(request, 'maya')).notices.every(item => item.read)).toBe(true)
  expect((await view(request, 'maya')).events.find(item => item.id === 'birthday-picnic')?.status).toBe('invited')
})

test('both clients close expired invitations and recover safely from a stale private plan link', async ({ page }) => {
  await page.setViewportSize(phone)
  for (const app of ['', expo]) {
    await visit(page, `${app}/event/last-set`)
    await expect(page.getByText('Did you make it?')).toBeVisible()
    await expect(button(page, 'Share event')).toHaveCount(0)
    await expect(page.getByText('Add to calendar')).toHaveCount(0)
    await visit(page, `${app}/create?meet=last-set`)
    await expect(page.getByText('This plan isn’t available')).toBeVisible()
    await expect(button(page, 'Publish event')).toHaveCount(0)
    await visit(page, `${app}/create?meet=jazz`)
    await expect(button(page, 'Everyone')).toBeDisabled()
    await expect(button(page, 'Leo Alves')).toBeEnabled()
  }
})

test('fan votes appear in the studio and disappear on unfollow', async ({ page }) => {
  await visit(page, '/host/afterglow')
  await expect(button(page, 'Rooftop jazz · 1')).toBeDisabled()
  await button(page, 'Follow').click()
  await button(page, 'Rooftop jazz · 1').click()
  await expect(button(page, 'Rooftop jazz · 2')).toHaveAttribute('aria-pressed', 'true')
  await visit(page, '/studio/profile')
  await expect(button(page, 'Rooftop jazz · 2')).toBeDisabled()
  await visit(page, '/host/afterglow')
  await button(page, 'Following').click()
  await expect(button(page, 'Rooftop jazz · 1')).toBeDisabled()
})

test('members can report a post for human review and receive a decision receipt', async ({ page }) => {
  await visit(page, '/event/jazz')
  const body = 'Bringing my trumpet for the jam.'
  const post = page.locator('.thread-message').filter({ hasText: body })
  await post.getByRole('button', { name: 'Report' }).click()
  await page.getByLabel('Reason').selectOption('Wrong details or spam')
  await page.getByLabel('Details (optional)').fill('Fictional moderation exercise')
  await button(page, 'Send report').click()
  const receipt = page.getByRole('status')
  await expect(receipt).toHaveText(/^Report [a-f0-9]{6} received\.$/)
  const id = (await receipt.innerText()).split(' ')[1]

  await visit(page, '/admin')
  const report = page.getByRole('article').filter({ hasText: `#${id}` })
  await expect(report).toContainText(body)
  await expect(report).toContainText('Fictional moderation exercise')
  await report.getByRole('button', { name: 'Remove post' }).click()
  await confirm(page, 'Remove post')
  await expect(report).toHaveCount(0)
  await visit(page, '/inbox')
  await page.getByText(`Review of report ${id} is complete.`, { exact: true }).click()
  await expect(page).toHaveURL(/\/event\/jazz$/)
  await expect(page.getByRole('heading', { name: 'Jazz in the Courtyard' })).toBeVisible()
  await expect(post).toHaveCount(0)
})

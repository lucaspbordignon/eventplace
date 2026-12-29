import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

import { button, expo, link, phone, visit } from './helpers'

const pages = [
  '/', '/event/jazz', '/event/birthday-picnic', '/host/afterglow', '/plans', '/saved', '/inbox', '/profile', '/create',
  '/studio', '/studio/events/sunset-sessions', '/studio/create', '/studio/profile', '/studio/inbox', '/admin'
]

async function audit(page: Page) {
  const { violations } = await new AxeBuilder({ page }).analyze()
  const issues = violations.map(rule => ({
    rule: rule.id, target: rule.nodes[0].target, problem: rule.nodes[0].failureSummary
  }))

  expect.soft(issues, page.url()).toEqual([])
}

async function checkWidth(page: Page, width: number) {
  await page.setViewportSize({ width, height: 844 })
  const contentWidth = await page.evaluate(() => document.documentElement.scrollWidth)
  expect.soft(contentWidth, `${page.url()} at ${width}px`).toBeLessThanOrEqual(width)
}

test('guest, organizer and review pages have accessible controls and fit small screens', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  for (const path of pages) {
    await visit(page, path)
    await page.evaluate(() => document.fonts.ready)
    for (const width of [320, 390, 768, 1024, 1440]) await checkWidth(page, width)
    await audit(page)
  }
  expect(errors).toEqual([])
})

test('keyboard users can open and dismiss filters and navigate the phone toolbar', async ({ page }) => {
  await page.setViewportSize(phone)
  await visit(page, '/')
  await audit(page)
  const filters = button(page, 'Filters')
  await filters.focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Filters' })).toBeVisible()
  await audit(page)
  await page.keyboard.press('Escape')
  await expect(filters).toBeFocused()
  await page.getByRole('searchbox').fill('jazz')
  await expect(page.getByText(/events? in Lisbon/)).toBeVisible()
  await audit(page)
  await page.getByRole('link', { name: 'Create event' }).press('Enter')
  await expect(page).toHaveURL(/\/create$/)
})

test('the shared invitation keeps RSVP clear of navigation and returns focus after sharing', async ({ page }) => {
  await visit(page, '/event/sunset-sessions')
  const join = button(page, 'I’m going')
  await expect(join).toBeVisible()
  await page.evaluate(() => document.fonts.ready)

  for (const [width, height] of [[1280, 720], [768, 1024], [390, 844], [375, 667], [320, 640]]) {
    await page.setViewportSize({ width, height })
    await expect(join).toBeInViewport({ ratio: 1 })
    const visible = await join.evaluate(element => {
      const { x, width, bottom } = element.getBoundingClientRect()
      return element.contains(document.elementFromPoint(x + width / 2, bottom - 2))
    })
    expect(visible, `RSVP at ${width} × ${height}`).toBe(true)
  }

  const share = button(page, 'Share event')
  await share.press('Enter')
  await expect(page.getByRole('dialog', { name: 'Who’s in?' })).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(share).toBeFocused()
})

test('guests open the shared names by keyboard and return to the preview on either client', async ({ page }) => {
  for (const app of ['', expo]) {
    await visit(page, `${app}/event/first-wave`)
    const preview = page.getByRole('button', { name: /Who’s going,? 3 guests sharing/ })
    await expect(preview).toBeVisible()
    await checkWidth(page, 320)
    await audit(page)
    await preview.press('Enter')
    const dialog = page.getByRole('dialog', { name: 'Who’s going' })
    await expect(dialog.getByText('Inês Pinto')).toBeVisible()
    await expect(dialog.getByText('Rosa Serra')).toBeVisible()
    await expect(dialog.getByText('Theo Reis')).toBeVisible()
    await expect(dialog.getByText('Alex Garcia')).toHaveCount(0)
    await audit(page)
    await page.keyboard.press('Escape')
    await expect(preview).toBeFocused()
  }
})

test('past event headings and the create link remain accessible across phone and tablet widths', async ({ page }) => {
  await page.setViewportSize(phone)
  await visit(page, '/event/last-set')
  await expect(page.getByRole('heading', { name: 'Did you make it?', level: 2 })).toBeVisible()
  await audit(page)

  const create = link(page, 'Create event')
  for (const width of [700, 701, 850, 851, 768]) {
    await checkWidth(page, width)
    await expect(create).toBeInViewport({ ratio: 1 })
  }
  await create.press('Enter')
  await expect(page).toHaveURL(/\/create$/)
})

test('Expo preview provides accessible discovery, event details, plans and creation', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.setViewportSize(phone)
  for (const path of ['/', '/event/sunset-sessions', '/event/birthday-picnic', '/host/afterglow', '/plans', '/inbox', '/profile', '/create']) {
    await visit(page, expo + path)
    await expect(page.getByRole('button').first()).toBeVisible()
    await checkWidth(page, phone.width)
    await audit(page)
    if (path === '/host/afterglow') {
      await button(page, 'Report announcement').click()
      await expect(page.getByRole('dialog', { name: 'Tell us what happened' })).toBeVisible()
      await audit(page)
    }
  }
  expect(errors).toEqual([])
})

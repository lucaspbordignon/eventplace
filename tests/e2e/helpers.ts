import { expect, type APIRequestContext, type Page } from '@playwright/test'

import type { Command, Receipt } from '@eventplace/core'

export const expo = 'http://127.0.0.1:8183'
export const phone = { width: 393, height: 852 }

export async function visit(page: Page, path: string) {
  const url = new URL('/api/session', 'http://127.0.0.1:3410')
  const ready = page.waitForResponse(response =>
    response.url() === url.href && response.request().method() === 'GET' && response.ok(), { timeout: 35000 })
  await page.goto(path)
  await ready
}

export async function refresh(page: Page) {
  const synced = page.waitForResponse(response => response.url().endsWith('/api/session') && response.ok())
  await page.evaluate(() => {
    document.dispatchEvent(new Event('visibilitychange'))
    window.dispatchEvent(new Event('focus'))
  })
  await synced
}

export const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
export const link = (page: Page, name: string) => page.getByRole('link', { name, exact: true })

export async function confirm(page: Page, label: string) {
  const dialog = page.getByRole('dialog')
  await dialog.getByRole('button', { name: label, exact: true }).click()
  await expect(dialog).toHaveCount(0)
}

export function actor(id: string) {
  return { 'X-Eventplace-Demo': id }
}

export async function send(request: APIRequestContext, id: string, command: Command): Promise<Receipt> {
  const response = await request.post('/api/session', { headers: actor(id), data: command })
  await expect(response).toBeOK()

  return response.json()
}

export async function view(request: APIRequestContext, id: string) {
  const response = await request.get('/api/session', { headers: actor(id) })
  await expect(response).toBeOK()
  const { session }: Receipt = await response.json()

  return session
}

export async function listing(request: APIRequestContext, actorId: string, eventId: string) {
  const session = await view(request, actorId)
  const event = session.events.find(item => item.id === eventId)
  if (!event) throw new Error(`Missing event ${eventId} for ${actorId}`)

  return event
}

import { strict as assert } from 'node:assert'

import { freshFilters, newEvent, withdrawalCommand, type Command, type Session } from '@eventplace/core'
import { execute, project, seed } from '@eventplace/core/server'

export const now = '2026-12-23T12:00'
export const publicInput = {
  ...newEvent(now, 'Lisbon'), title: 'Chess on the grass', description: 'Bring a board.',
  venue: 'North lawn', capacity: 1
}

export const creation = { type: 'create', draft: false, dates: 1, invitees: [] as string[], input: publicInput } satisfies Command
export const filter = freshFilters('Lisbon')
export const find = (view: Session, id: string) => {
  const event = view.events.find(item => item.id === id)
  assert.ok(event)
  return event
}

export function fixture() {
  const state = seed(now)
  const view = (actor: string) => project(state, actor, now)
  const send = (actor: string, action: Command) => execute(state, actor, action, now)
  const join = (actor: string, eventId: string) => send(actor, { type: 'rsvp', eventId, active: true })
  const leave = (actor: string, eventId: string) => send(actor, withdrawalCommand(find(view(actor), eventId)))

  return { state, view, send, join, leave }
}

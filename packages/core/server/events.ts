import { isDeepStrictEqual } from 'node:util'

import type { Action } from '../commands'
import { editableEvent } from '../discover'
import { addDays, hasEnded, validSchedule } from '../time'

import { invite, promote } from './guests'
import { blocked, ensure, goingCount, notify, notifyGuests, notifyInvitation, owned, requireCurrent } from './model'
import type { Context, Occurrence } from './model'

const clockChange = 'Choose a start and end outside the hour when Lisbon clocks change. Check each date in the series.'

function notifyFollowers(ctx: Context, event: Occurrence) {
  if (event.privacy !== 'public') return

  for (const person of ctx.state.members) {
    if (person.following.includes(event.hostId)) {
      notify(ctx, event, person.id, `${ctx.actor.name} added ${event.title}`)
    }
  }
}

function notifyInvitees(ctx: Context, event: Occurrence) {
  for (const guest of event.guests) {
    if (guest.status === 'invited') notifyInvitation(ctx, event, guest.id)
  }
}

function checkSource(ctx: Context, sourceId?: string) {
  if (!sourceId) return
  const source = ctx.state.events.find(item => item.id === sourceId)
  const available = source?.privacy === 'public' && source.state === 'published' && source.start > ctx.now

  ensure(available && !blocked(ctx.state, ctx.actor.id, source.hostId),
    'The public event is no longer available. You can make a separate private plan.')
}

function notifyMeetup(ctx: Context, source: Occurrence, plan: Occurrence) {
  const change = source.state === 'cancelled' ? 'was cancelled' : 'has new details'
  const title = `The public event for your private plan ${change}. Check your plans.`
  const guests = plan.guests.filter(guest => guest.status === 'going').map(guest => guest.id)

  for (const id of [plan.hostId, ...guests]) {
    if (blocked(ctx.state, id, source.hostId) || blocked(ctx.state, id, plan.hostId)) continue
    if (source.guests.some(guest => guest.id === id && ['going', 'waiting'].includes(guest.status))) continue

    notify(ctx, plan, id, title)
  }
}

function notifyPlans(ctx: Context, source: Occurrence) {
  if (source.privacy !== 'public') return
  for (const plan of ctx.state.events) {
    if (plan.sourceId !== source.id || plan.state !== 'published' || hasEnded(plan, ctx.now)) continue

    notifyMeetup(ctx, source, plan)
  }
}

function occurrence(ctx: Context, action: Action<'create'>, week: number): Occurrence {
  const event: Occurrence = {
    ...action.input, start: addDays(action.input.start, week * 7),
    id: crypto.randomUUID(), hostId: ctx.actor.id, sourceId: action.sourceId, revision: 1,
    state: action.draft ? 'draft' : 'published', locked: false, featured: false,
    guests: [], posts: [], attendance: {}
  }
  ensure(validSchedule(event), clockChange)
  for (const id of action.invitees) invite(ctx, event, id)
  return event
}

export function createEvent(ctx: Context, action: Action<'create'>) {
  ensure(action.input.start > ctx.now, 'Pick a future date and time.')
  ensure(!action.draft || action.dates === 1, 'Save a single date as a draft.')
  if (action.sourceId) {
    ensure(action.input.privacy === 'private' && action.dates === 1, 'Choose one invite-only date for a meetup.')
    checkSource(ctx, action.sourceId)
  }
  const dates = Array.from({ length: action.dates }, (_, index) => occurrence(ctx, action, index))
  ctx.state.events.unshift(...dates)

  if (!action.draft) {
    notifyFollowers(ctx, dates[0])
    for (const event of dates) notifyInvitees(ctx, event)
  }
  const message = action.dates > 1 ? `${action.dates} dates published.` : 'Your event is live.'
  return { eventId: dates[0].id, message: action.draft ? 'Draft saved.' : message }
}

function validateDetails(ctx: Context, event: Occurrence, input: Action<'edit'>['input']) {
  ensure(input.start > ctx.now, 'Pick a future date and time.')
  ensure(validSchedule(input), clockChange)
  ensure(input.privacy === event.privacy, 'Create a new event to change the audience.')
  ensure(input.capacity >= goingCount(event), 'Capacity must cover all confirmed guests.')
}

export function editEvent(ctx: Context, action: Action<'edit'>) {
  const event = owned(ctx, action.eventId)
  requireCurrent(event, action.revision)
  ensure(event.state === 'draft' || !hasEnded(event, ctx.now), 'This event has ended.')

  const current = editableEvent(event)
  const input = { ...current, ...action.input }
  const listChanged = current.guestListAudience !== input.guestListAudience
  const listOnly = listChanged && isDeepStrictEqual({ ...current, guestListAudience: input.guestListAudience }, input)
  if (!listOnly) validateDetails(ctx, event, input)

  if (listChanged) delete event.rsvpSharing
  Object.assign(event, input)
  event.revision++
  if (event.state === 'published' && !listOnly) {
    notifyGuests(ctx, event, 'has new details. Check the latest time and place.')
    notifyPlans(ctx, event)
    promote(ctx, event)
  }
  return { eventId: event.id, message: listOnly ? 'Guest list visibility saved.' : 'Changes saved.' }
}

export function publish(ctx: Context, action: Action<'publish'>) {
  const event = owned(ctx, action.eventId)
  requireCurrent(event, action.revision)
  ensure(event.state === 'draft', 'This event is already live.')
  ensure(event.start > ctx.now, 'Choose a future date first.')
  ensure(validSchedule(event), clockChange)
  checkSource(ctx, event.sourceId)
  event.state = 'published'
  event.revision++
  notifyFollowers(ctx, event)
  notifyInvitees(ctx, event)
  return { eventId: event.id, message: 'Your event is live.' }
}

export function discard(ctx: Context, action: Action<'discard'>) {
  const event = owned(ctx, action.eventId)
  requireCurrent(event, action.revision)
  ensure(event.state === 'draft', 'Only unpublished drafts can be deleted.')

  ctx.state.events = ctx.state.events.filter(item => item.id !== event.id)
  return { message: 'Draft deleted. No invitations were sent.' }
}

export function cancel(ctx: Context, event: Occurrence) {
  ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'This event is no longer active.')
  event.state = 'cancelled'
  delete event.rsvpSharing
  event.revision++
  event.locked = true
  notifyGuests(ctx, event, 'was cancelled.')
  notifyPlans(ctx, event)
  return { message: 'Event cancelled. We notified guests in their inboxes.' }
}

export function cancelEvent(ctx: Context, action: Action<'cancel'>) {
  const event = owned(ctx, action.eventId)
  requireCurrent(event, action.revision)
  return cancel(ctx, event)
}

export function setLock(ctx: Context, action: Action<'lock'>) {
  const event = owned(ctx, action.eventId)
  ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'This discussion has ended.')
  event.locked = action.active
  return { message: event.locked ? 'Discussion paused.' : 'Discussion reopened.' }
}

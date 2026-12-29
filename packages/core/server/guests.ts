import type { Guest } from '../catalog'
import type { Action } from '../commands'
import { hasEnded } from '../time'

import { revokeSharing } from './going'
import { blocked, ensure, getMember, guestOf, isFull, notify, notifyInvitation, owned, readable, requireCurrent } from './model'
import type { Context, Occurrence } from './model'

function nextRevision(guest?: Guest) {
  return guest ? (guest.responseRevision || 1) + 1 : 1
}

function changeStatus(guest: Guest, status: Guest['status']) {
  guest.responseRevision = nextRevision(guest)
  guest.status = status
}

function requireResponse(guest: Guest, revision: number) {
  ensure((guest.responseRevision || 1) === revision, 'This RSVP changed. Check the latest status before continuing.')
}

function promote(ctx: Context, event: Occurrence) {
  if (event.state !== 'published' || hasEnded(event, ctx.now)) return
  const waiting = event.guests.filter(guest => guest.status === 'waiting')
  for (const guest of waiting) {
    if (isFull(event)) break
    if (blocked(ctx.state, guest.id, event.hostId)) continue

    changeStatus(guest, 'going')
    notify(ctx, event, guest.id, 'You’re off the waitlist! A spot opened up.')
  }
}

function endInvitation(ctx: Context, event: Occurrence, guest: Guest) {
  changeStatus(guest, 'declined')
  if (event.state === 'draft') return

  const invitation = ctx.state.notices.find(item =>
    item.eventId === event.id && item.recipient === guest.id && item.kind === 'invitation')
  if (!invitation) return

  invitation.kind = 'access-ended'
  invitation.title = 'This private invitation is no longer active.'
}

function suspendRegistration(ctx: Context, event: Occurrence, guest: Guest) {
  if (guest.status === 'invited') return endInvitation(ctx, event, guest)

  revokeSharing(event, guest)
}

export function updateRegistrations(ctx: Context, other: string, blocking: boolean) {
  const hosts = [ctx.actor.id, other]
  const events = ctx.state.events.filter(event => hosts.includes(event.hostId))

  for (const event of events) {
    const id = event.hostId === other ? ctx.actor.id : other
    const guest = guestOf(event, id)

    if (!guest) continue
    if (blocking) suspendRegistration(ctx, event, guest)
    else if (guest.status === 'waiting') promote(ctx, event)
  }
}

export function removeGuest(ctx: Context, event: Occurrence, guest: Guest, byHost: boolean) {
  if (!byHost && guest.status === 'invited') return endInvitation(ctx, event, guest)

  revokeSharing(event, guest)
  changeStatus(guest, byHost ? 'removed' : 'declined')
  guest.checkedIn = false
  if (byHost) {
    notify(ctx, event, guest.id, 'The host removed you from the guest list. You no longer have access to the discussion.', 'access-ended')
  } else if (event.privacy === 'private') {
    notify(ctx, event, guest.id, 'You left a private event. You’ll need a new invitation to return.', 'access-ended')
  }
  promote(ctx, event)
}

function addToEnd(event: Occurrence, id: string, status: Guest['status']) {
  const responseRevision = nextRevision(guestOf(event, id))
  const guest: Guest = { id, status, checkedIn: false, responseRevision }
  event.guests = event.guests.filter(item => item.id !== id)
  event.guests.push(guest)
  return guest
}

export function invite(ctx: Context, event: Occurrence, id: string) {
  ensure(event.privacy === 'private', 'Use the public event link to invite friends.')
  ensure(id !== event.hostId && getMember(ctx.state, id).kind === 'person', 'Choose a guest.')
  ensure(!blocked(ctx.state, event.hostId, id), 'You can’t invite this person.')
  const guest = guestOf(event, id)
  ensure(!guest || ['removed', 'declined'].includes(guest.status), 'This person is on the list.')
  addToEnd(event, id, 'invited')
}

function join(ctx: Context, event: Occurrence, guest?: Guest) {
  const { actor, state } = ctx
  ensure(guest?.status !== 'removed', 'The host has closed your registration.')
  ensure(!blocked(state, actor.id, event.hostId), 'You can’t join this event.')
  if (guest && ['going', 'waiting', 'pending'].includes(guest.status)) return 'Your response is up to date.'
  if (event.privacy === 'private') {
    ensure(guest?.status === 'invited', 'You need an invitation.')
    changeStatus(guest, 'pending')
    notify(ctx, event, event.hostId, 'A guest is waiting for approval.')
    return 'Request sent. The host will confirm your place.'
  }
  const next = addToEnd(event, actor.id, isFull(event) ? 'waiting' : 'going')
  return next.status === 'going' ? 'You’re going! Find it in My plans.' : 'You’re on the waitlist.'
}

const withdrawalMessages: Partial<Record<Guest['status'], string>> = {
  invited: 'Invitation declined.',
  pending: 'Request withdrawn.',
  waiting: 'You’ve left the waitlist.',
  going: 'You’ve left this event.'
}

export function rsvp(ctx: Context, action: Action<'rsvp'>) {
  const event = readable(ctx, action.eventId)
  ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'Registration has closed.')
  ensure(event.hostId !== ctx.actor.id && ctx.actor.kind === 'person', 'Use your guest profile to RSVP.')
  const guest = guestOf(event, ctx.actor.id)
  if (action.active) return { message: join(ctx, event, guest) }

  const message = guest && withdrawalMessages[guest.status]
  ensure(guest && message, 'You’re no longer on this list.')
  requireCurrent(event, action.revision)
  requireResponse(guest, action.responseRevision)
  removeGuest(ctx, event, guest, false)
  return { message }
}

export function recordAttendance(ctx: Context, action: Action<'attendance'>) {
  const event = readable(ctx, action.eventId)
  ensure(event.state === 'published' && hasEnded(event, ctx.now), 'This event hasn’t finished.')
  ensure(guestOf(event, ctx.actor.id)?.status === 'going', 'Only registered guests can respond.')
  event.attendance[ctx.actor.id] = action.answer
  return { message: 'Thanks for letting us know.' }
}

function approve(ctx: Context, event: Occurrence, guest: Guest) {
  ensure(guest.status === 'pending', 'Only pending requests can be approved.')
  ensure(!blocked(ctx.state, event.hostId, guest.id), 'This guest can’t join this event.')

  const next = addToEnd(event, guest.id, isFull(event) ? 'waiting' : 'going')
  notify(ctx, event, guest.id, next.status === 'going' ? 'Your spot is confirmed.' : 'You’re on the waitlist.')
}

function draftInvitation(ctx: Context, event: Occurrence, command: Action<'guest'>) {
  const { personId, action } = command
  ensure(event.privacy === 'private', 'Public events use a share link after publishing.')
  if (action === 'invite') {
    invite(ctx, event, personId)
  } else {
    const guest = guestOf(event, personId)
    ensure(action === 'remove' && guest?.status === 'invited', 'Choose a draft invitation.')
    requireResponse(guest, command.responseRevision)
    event.guests = event.guests.filter(guest => guest.id !== personId)
  }

  event.revision++
  return { message: 'Draft updated. No invitation sent.' }
}

function setCheckIn(guest: Guest, checkedIn: boolean) {
  ensure(guest.status === 'going', 'Only confirmed guests can check in.')
  if (guest.checkedIn === checkedIn) return

  guest.checkedIn = checkedIn
  guest.responseRevision = nextRevision(guest)
}

export function manageGuest(ctx: Context, action: Action<'guest'>) {
  const event = owned(ctx, action.eventId)
  requireCurrent(event, action.revision)
  if (event.state === 'draft') return draftInvitation(ctx, event, action)
  ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'This guest list is closed.')
  if (action.action === 'invite') {
    invite(ctx, event, action.personId)
    notifyInvitation(ctx, event, action.personId)
    return { message: 'Invitation sent to their inbox.' }
  }

  const guest = guestOf(event, action.personId)
  ensure(guest && !['removed', 'declined'].includes(guest.status), 'This guest is no longer registered.')
  requireResponse(guest, action.responseRevision)

  if (action.action === 'approve') approve(ctx, event, guest)
  else if (action.action === 'remove') removeGuest(ctx, event, guest, true)
  else setCheckIn(guest, action.action === 'check-in')

  return { message: 'Guest list updated.' }
}

export { promote }

import type { Guest, Listing } from '../catalog'
import type { Action } from '../commands'
import { hasEnded } from '../time'

import { blocked, ensure, getMember, guestOf, readable, requireCurrent, type Context, type Occurrence } from './model'

function available(event: Occurrence, now: string) {
  const enabled = event.guestListAudience === 'confirmed' ||
    (event.guestListAudience === 'everyone' && event.privacy === 'public')

  return enabled && event.state === 'published' && !hasEnded(event, now)
}

function canView(ctx: Context, event: Occurrence, guest?: Guest) {
  const { actor, state, now } = ctx
  if (actor.kind !== 'person' || actor.id === event.hostId || guest?.status === 'removed') return false
  if (!available(event, now) || blocked(state, actor.id, event.hostId)) return false

  return event.guestListAudience === 'everyone' || guest?.status === 'going'
}

function sharingRevision(event: Occurrence, id: string) {
  return event.rsvpSharing?.[id]?.revision || 1
}

export function goingList(ctx: Context, event: Occurrence, guest?: Guest): Listing['goingList'] {
  if (!canView(ctx, event, guest)) return
  const { actor, state } = ctx
  const ids = event.guests
    .filter(({ id, status }) => status === 'going' && event.rsvpSharing?.[id]?.active)
    .filter(({ id }) => !blocked(state, actor.id, id) && !blocked(state, event.hostId, id))
    .map(({ id }) => id)
    .sort((a, b) => getMember(state, a).name.localeCompare(getMember(state, b).name))

  if (guest?.status !== 'going') return { ids }
  return { ids, sharingRevision: sharingRevision(event, actor.id) }
}

function setSharing(event: Occurrence, id: string, active: boolean) {
  event.rsvpSharing ||= {}
  event.rsvpSharing[id] = { active, revision: sharingRevision(event, id) + 1 }
}

export function revokeSharing(event: Occurrence, guest: Guest) {
  if (guest.status === 'going' && event.guestListAudience && event.guestListAudience !== 'host') {
    setSharing(event, guest.id, false)
  }
}

export function shareRsvp(ctx: Context, action: Action<'shareRsvp'>) {
  const event = readable(ctx, action.eventId)
  const id = ctx.actor.id
  const guest = guestOf(event, id)
  requireCurrent(event, action.revision)
  ensure(guest?.status === 'going' && canView(ctx, event, guest), 'Sharing is unavailable for this RSVP.')
  ensure(sharingRevision(event, id) === action.sharingRevision, 'Your visibility changed. Check who can see you and try again.')

  setSharing(event, id, action.active)
  return { message: action.active ? 'You’re on the shared list.' : 'You’re off the shared list. Your spot is still confirmed.' }
}

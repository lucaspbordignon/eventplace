import type { Announcement, EventInput, FanQuestion, Guest, Lifecycle, Member, Notice, Post, SafetyReport } from '../catalog'
import { hasEnded } from '../time'

export interface Occurrence extends EventInput {
  id: string
  hostId: string
  sourceId?: string
  revision: number
  state: Lifecycle
  locked: boolean
  featured: boolean
  guests: Guest[]
  rsvpSharing?: Record<string, { active: boolean; revision: number }>
  posts: Post[]
  attendance: Record<string, 'yes' | 'no'>
}

export interface State {
  sequence: number
  members: Member[]
  events: Occurrence[]
  notices: (Notice & { recipient: string })[]
  reports: (SafetyReport & { reporter: string })[]
  announcements?: Record<string, Announcement>
  questions?: Record<string, Omit<FanQuestion, 'choice' | 'counts'> & { votes: Record<string, 0 | 1> }>
}

export interface Context {
  state: State
  actor: Member
  now: string
}

export interface Result {
  message: string
  eventId?: string
}

export class Rejected extends Error {}

export function ensure(value: unknown, reason: string): asserts value {
  if (!value) throw new Rejected(reason)
}

export function getMember(state: State, id: string) {
  const member = state.members.find(item => item.id === id)
  ensure(member, 'Choose a demo profile to continue.')
  return member
}

export function blocked(state: State, left: string, right: string) {
  return getMember(state, left).blocked.includes(right) || getMember(state, right).blocked.includes(left)
}

export function guestOf(event: Occurrence, id: string) {
  return event.guests.find(guest => guest.id === id)
}

export function goingCount(event: Occurrence) {
  return event.guests.filter(guest => guest.status === 'going').length
}

export function isFull(event: Occurrence) {
  return goingCount(event) >= event.capacity
}

export function canRead(event: Occurrence, memberId: string) {
  if (event.hostId === memberId) return true
  if (event.state === 'draft') return false
  if (event.privacy === 'public') return true
  const status = guestOf(event, memberId)?.status || 'none'

  return ['going', 'waiting', 'pending', 'invited'].includes(status)
}

export function mayDiscuss(event: Occurrence, id: string) {
  return event.hostId === id || guestOf(event, id)?.status === 'going'
}

export function canReadThread(event: Occurrence, viewer: string, now: string, paused: boolean) {
  if (paused || event.state !== 'published' || !mayDiscuss(event, viewer)) return false
  return event.hostId === viewer || event.privacy === 'public' || !hasEnded(event, now)
}

export function readable({ state, actor }: Context, id: string) {
  const event = state.events.find(item => item.id === id)
  ensure(event && canRead(event, actor.id), 'This event is unavailable.')
  return event
}

export function owned(ctx: Context, id: string) {
  const event = readable(ctx, id)
  ensure(event.hostId === ctx.actor.id, 'Only the host can manage this event.')
  return event
}

export function requireCurrent(event: Occurrence, revision: number) {
  ensure(event.revision === revision, 'This event changed. Reload it before saving.')
  ensure(event.state !== 'cancelled', 'This event has been cancelled.')
}

export function notify(ctx: Context, event: Occurrence | undefined, recipient: string, title: string, kind?: Notice['kind']) {
  ctx.state.notices.unshift({
    id: crypto.randomUUID(), recipient, title, eventId: event?.id, at: ctx.now, read: false, kind
  })
}

export const invitationTitle = 'You have a private invitation.'

export function notifyInvitation(ctx: Context, event: Occurrence, guestId: string) {
  notify(ctx, event, guestId, invitationTitle, 'invitation')
}

export function notifyGuests(ctx: Context, event: Occurrence, action: string) {
  const label = event.privacy === 'private' ? 'A private event' : event.title
  for (const guest of event.guests) {
    if (!['going', 'waiting', 'pending', 'invited'].includes(guest.status)) continue
    if (event.state !== 'cancelled' && blocked(ctx.state, guest.id, event.hostId)) continue

    notify(ctx, event, guest.id, `${label} ${action}`)
  }
}

export function announce(ctx: Context, event: Occurrence) {
  const label = event.privacy === 'private' ? 'A private event' : event.title
  for (const guest of event.guests) {
    if (guest.status !== 'going' || blocked(ctx.state, guest.id, event.hostId)) continue

    notify(ctx, event, guest.id, `${label} has a new host update.`)
  }
}

import {
  demoVisitors, eventPath, guestListAudiences, guestListKeys, profilePath, statusText, type EventInput,
  type Guest, type GuestListAudience, type Listing, type Member, type Profile, type Session
} from './catalog'
import type { Action } from './commands'
import { addElapsedMinutes, displayDate, displayDay, hasEnded, validSchedule } from './time'
import { discoverable, editableEvent } from './discover'

export function hostProfile(session: Session, event: Listing) {
  return session.profiles[event.hostId]
}

export const publicProfileEvents = (session: Session, host: Profile) =>
  session.events.filter(event => event.hostId === host.id && discoverable(event, session))
    .sort((a, b) => a.start.localeCompare(b.start))

export function shareable(event: Listing, now: string) {
  return event.state === 'published' && event.privacy === 'public' && !hasEnded(event, now) && !event.interactionPaused
}

export function calendarAction(event: Listing, now: string) {
  if (event.privacy !== 'public' || event.interactionPaused || hasEnded(event, now)) return ''
  if (event.state === 'cancelled') return 'Download cancellation'
  return event.state === 'published' ? 'Add to calendar' : ''
}

export function canSave(event: Listing, session: Session) {
  if (event.hostId === session.me.id || event.privacy === 'private') return false
  return session.me.saved.includes(event.id) || shareable(event, session.now)
}

export function publicLink(target: Listing | Profile, { me, now }: Session) {
  if ('hostId' in target) {
    if (!shareable(target, now)) return

    return {
      label: 'Share event', heading: 'Who’s in?', field: 'Event link', title: target.title,
      path: eventPath(target.id), image: target.cover, eventId: target.id,
      hint: 'This link opens the public event. Sharing it doesn’t change who can see your RSVP.',
      text: `Who’s in? ${target.title} · ${displayDay(target.start)} in ${target.city}`,
      canMeet: me.kind === 'person' && target.start > now
    }
  }
  if (target.kind === 'team' || target.interactionPaused) return

  return {
    label: 'Share profile', heading: 'Share profile', field: 'Profile link', title: target.name,
    path: profilePath(target.id), image: target.avatar, hint: 'Only public events appear on this profile.',
    text: `Explore ${target.name} on Eventplace.`
  }
}

export type PublicLink = NonNullable<ReturnType<typeof publicLink>>

export function management(event: Listing, now: string) {
  const draft = event.state === 'draft'
  const live = event.state === 'published' && !hasEnded(event, now)
  const label = { published: live ? 'Live' : 'Ended', cancelled: 'Cancelled', draft: 'Draft' }[event.state]

  return { live, editable: draft || live, rosterOpen: live || (draft && event.privacy === 'private'), label }
}

export function invitationHint(event: Listing) {
  if (event.state === 'draft') return 'Invitations stay in this draft until you publish. Nobody has been notified.'
  return 'Guests get an invitation in their inbox. Approve requests to reveal the address.'
}

export function guestListField(event: EventInput, original?: Listing) {
  const selected = event.guestListAudience || 'host'
  const previous = original?.guestListAudience || 'host'
  const options = guestListKeys.filter(key => event.privacy === 'public' || key !== 'everyone')
    .map(value => ({ value, label: guestListAudiences[value] }))
  const changed = Boolean(original && selected !== previous)
  const reset = changed && original?.state === 'published' && previous !== 'host'
  const hint = selected === 'host'
    ? 'Only you see the guest list.'
    : 'Confirmed guests choose whether to share their profiles. Only you see the full guest list.'

  return { options, selected, changed, hint, warning: reset ? 'Changing this clears the shared list. Guests must opt in again.' : '' }
}

export function withPrivacy(event: EventInput, privacy: EventInput['privacy']) {
  if (privacy === 'private' && event.guestListAudience === 'everyone') {
    return { ...event, privacy, guestListAudience: 'host' as const }
  }

  return { ...event, privacy }
}

export function sharingCommand(event: Listing, active: boolean): Action<'shareRsvp'> {
  const sharingRevision = event.goingList?.sharingRevision
  if (!sharingRevision) throw new Error('Only confirmed guests can share their RSVP.')

  return { type: 'shareRsvp', eventId: event.id, revision: event.revision, sharingRevision, active }
}

export function sharingHint(audience?: GuestListAudience) {
  const viewers = audience === 'everyone' ? 'everyone on Eventplace' : 'current and future confirmed guests'

  return `Share your name, photo and profile link with ${viewers} until the event ends.`
}

export function guestCommand(event: Listing, personId: string, action: Action<'guest'>['action']): Action<'guest'> {
  if (action === 'invite') return { type: 'guest', eventId: event.id, revision: event.revision, personId, action }

  const guest = event.guests.find(item => item.id === personId)
  if (!guest) throw new Error('Choose a guest on this list.')
  return rosterCommand(event, guest, action)
}

export function rosterCommand(event: Listing, guest: Guest, action: Exclude<Action<'guest'>['action'], 'invite'>) {
  return {
    type: 'guest', eventId: event.id, personId: guest.id, action,
    revision: event.revision, responseRevision: guest.responseRevision || 1
  } as const
}

export function withdrawalCommand(event: Listing) {
  return {
    type: 'rsvp', eventId: event.id, active: false,
    revision: event.revision, responseRevision: event.responseRevision || 1
  } as const
}

export function guestLabel(event: Listing, guest: Guest, person: Profile) {
  if (event.state === 'draft') return 'Invitation pending publication'
  if (person.interactionPaused && guest.status === 'pending') return 'Request paused'
  if (person.interactionPaused && guest.status === 'waiting') return 'Waitlist paused'
  return guest.checkedIn ? 'Checked in' : statusText[guest.status]
}

export function guestAction(event: Listing, guest: Guest, person: Profile) {
  if (guest.status === 'pending' && !person.interactionPaused) {
    const label = event.full ? 'Add to waitlist' : 'Approve'
    return { action: 'approve', label, name: `${label}: ${person.name}` } as const
  }
  if (guest.status !== 'going') return
  if (guest.checkedIn) return { action: 'undo', label: 'Undo check-in', name: `Undo check-in for ${person.name}` } as const

  return { action: 'check-in', label: 'Check in', name: `Check in ${person.name}` } as const
}

export function removalHint(event: Listing, guest: Guest) {
  if (event.state === 'draft') return 'They’ll be removed from this draft. No invitation or notice will be sent.'
  if (guest.status === 'going') return 'They’ll lose access to the discussion. Any open spot goes to the next person waiting.'
  return 'They’ll lose their place on this list and get an inbox notice.'
}

export function locationHint(event: Listing, now: string) {
  if (event.venue) return event.city
  if (event.interactionPaused || event.state === 'cancelled' || hasEnded(event, now)) return 'Private address hidden'
  if (event.status === 'going') return 'Reconnect to see the private address'

  return 'Address visible after confirmation'
}

export function offlineSession(session: Session): Session {
  const events = session.events.map(event => {
    if (event.hostId === session.me.id) return event
    const details = event.privacy === 'private' ? { venue: '', description: '' } : {}

    return { ...event, ...details, posts: [], canReadThread: false, goingList: undefined }
  })

  return { ...session, events, reports: [] }
}

export function endEventPrompt(event: Listing) {
  if (event.state === 'draft') return {
    type: 'discard', action: 'Delete draft', title: 'Delete this draft?', label: 'Delete draft',
    notice: 'This deletes the draft and its guest list. No invitations will be sent.'
  } as const

  const count = visibleGuests(event).length
  const recipients = count === 1 ? '1 guest' : `${count} guests`
  const audience = count ? `We’ll notify ${recipients} in Eventplace.` : 'There are no guests to notify.'

  return {
    type: 'cancel', action: 'Cancel event', title: 'Cancel this date?', label: 'Yes, cancel event',
    notice: `Registration and discussion will close. ${audience} This can’t be undone.`
  } as const
}

export function discussionPosts(event: Listing) {
  const updates = event.posts.filter(post => post.kind === 'update').reverse()
  const comments = event.posts.filter(post => post.kind === 'comment')

  return [...updates, ...comments]
}

export function companionPlan(event: Listing, now: string) {
  const before = addElapsedMinutes(event.start, -60)
  const early = before > now && validSchedule({ ...event, start: before, duration: 60 })
  return {
    ...editableEvent(event),
    title: `Meet up for ${event.title}`.slice(0, 70),
    start: early ? before : event.start, duration: 60,
    venue: '', description: 'Let’s meet up and head in together.',
    privacy: 'private' as const, guestListAudience: 'host' as const, capacity: 8, price: 0
  }
}

export function meetupSource(plan: Listing, session: Session) {
  if (!plan.sourceId || plan.interactionPaused) return
  const event = session.events.find(item => item.id === plan.sourceId)
  if (!event || event.interactionPaused || event.privacy !== 'public') return

  const date = displayDate(event.start)
  if (event.state === 'cancelled') return { event, date, hint: 'Public event cancelled. This private plan is separate.' }
  if (hasEnded(event, session.now)) return { event, date, hint: 'The public event has ended.' }

  return { event, date, hint: 'RSVP separately for the public event. Your private plan stays between friends.' }
}

export function withdrawalNotice(event: Listing) {
  const notices: Partial<Record<Guest['status'], string>> = {
    invited: 'This invitation will disappear from your plans.',
    pending: 'The host will no longer see your request.',
    waiting: 'You’ll lose your place on the waitlist.',
    going: 'You’ll give up your spot and access to the discussion.'
  }
  const rejoin = event.privacy === 'private' ? ' You’ll need another invitation to return.' : ''

  return `${event.title} · ${displayDay(event.start)}. ${notices[event.status] || ''}${rejoin}`
}

interface EditorRequest { edit?: string; duplicate?: string; meet?: string }

export function editorSource(session: Session, { edit, duplicate, meet }: EditorRequest) {
  const ids = [edit, duplicate, meet].filter(id => typeof id === 'string' || Array.isArray(id))
  if (!ids.length) return {}
  if (ids.length !== 1) return

  const event = session.events.find(item => item.id === ids[0])
  if (!event) return
  if (meet) return discoverable(event, session) ? { companion: event } : undefined
  if (event.hostId !== session.me.id) return
  if (duplicate) return { copy: event }
  if (management(event, session.now).editable) return { current: event }
}

export const blockNotice = 'This ends follows and invitations and hides posts, private addresses and each other’s shared RSVPs. Requests and waitlists pause. Hosts still see your registration until you leave.'
export const unblockNotice = 'Events, posts and shared RSVPs can appear again. Requests and waitlists resume, and confirmed guests can see private addresses again.'

export function blockCommand(me: Member, profileId: string): Action<'block'> {
  const revision = me.blockRevisions?.[profileId] || 1

  return { type: 'block', profileId, active: !me.blocked.includes(profileId), revision }
}

export function registration(event: Listing, me: Member, now: string) {
  if (event.hostId === me.id) return { mode: 'manage', label: 'Manage event' } as const
  if (event.state !== 'published') return { mode: 'closed', label: 'Event cancelled' } as const
  if (hasEnded(event, now)) return { mode: 'past', label: 'Event ended' } as const
  if (event.status === 'removed') return { mode: 'closed', label: 'Registration closed' } as const
  if (event.status === 'going') return { mode: 'leave', label: 'Leave event' } as const
  if (event.status === 'waiting') return { mode: 'leave', label: 'Leave waitlist' } as const
  if (event.status === 'pending') return { mode: 'leave', label: 'Withdraw request' } as const
  if (event.interactionPaused) return { mode: 'closed', label: 'Registration unavailable' } as const
  if (event.status === 'invited') return { mode: 'invite', label: 'Request to join' } as const
  return { mode: 'join', label: event.full ? 'Join waitlist' : 'I’m going' } as const
}

function visibilityHint(event: Listing) {
  const audience = event.guestListAudience || 'host'
  if (event.status === 'going' && audience !== 'host') {
    return event.goingList ? 'You choose whether to appear in Who’s going.' : 'Reconnect to check your RSVP visibility.'
  }
  if (audience === 'confirmed') return 'See who’s going once confirmed. Sharing your name is optional.'
  if (audience === 'everyone') return 'Only the host sees your RSVP unless you choose to share it.'

  return 'Only you and the host see your RSVP. Guests see your name if you post.'
}

export function responseHint(event: Listing) {
  if (event.state === 'cancelled') return 'This event was cancelled. Remove it from your calendar if you saved a copy.'
  if (event.interactionPaused) return 'Interactions are paused. You can still leave the guest list.'
  if (event.status === 'waiting') return 'We’ll let you know in your inbox if a spot opens up.'
  if (event.status === 'pending') return 'You’ll see an inbox update when your host responds.'
  if (event.privacy === 'private' && event.status !== 'going') return 'Only invited guests can request a spot. The host approves each request.'
  if (!event.price) return visibilityHint(event)
  if (event.status === 'going') return 'Pay at the venue. An RSVP doesn’t buy a ticket.'
  return 'Your RSVP starts private. Pay at the venue. No ticket included.'
}

export const visibleGuests = (event: Listing) => event.guests.filter(guest =>
  ['invited', 'pending', 'going', 'waiting'].includes(guest.status))

export function rosterCounts(event: Listing) {
  const guests = visibleGuests(event)
  return {
    invited: guests.filter(guest => guest.status === 'invited').length,
    pending: guests.filter(guest => guest.status === 'pending').length,
    going: guests.filter(guest => guest.status === 'going').length,
    waiting: guests.filter(guest => guest.status === 'waiting').length,
    attended: guests.filter(guest => guest.checkedIn).length
  }
}

export function availableInvites(session: Session, event?: Listing) {
  const roster = event ? visibleGuests(event) : []
  return demoVisitors.map(id => session.profiles[id]).filter(person =>
    person.id !== session.me.id && !person.interactionPaused &&
    !roster.some(guest => guest.id === person.id))
}

import type { Listing, Member, Pilot, Profile, Session } from '../catalog'
import { editableEvent } from '../discover'
import { hasEnded } from '../time'
import { announcementsFor, companyPostText, fanQuestions } from './fans'
import { goingList } from './going'
import { blocked, canRead, canReadThread, getMember, guestOf, isFull } from './model'
import type { Context, Occurrence, State } from './model'

function profile(member: Member): Profile {
  const { id, kind, avatar, name, bio, city } = member

  return { id, kind, avatar, name, bio, city }
}

function profilesFor(state: State, viewer?: string) {
  return Object.fromEntries(state.members.map(member => {
    const visible = profile(member)
    if (viewer && blocked(state, viewer, member.id)) visible.interactionPaused = true

    return [member.id, visible]
  }))
}

function publicFields(event: Occurrence) {
  const { id, hostId, revision, state, featured, locked } = event

  return { ...editableEvent(event), id, hostId, revision, state, featured, locked, full: isFull(event) }
}

export function publicListings(state: State): Listing[] {
  return state.events.filter(event => event.privacy === 'public' && event.state !== 'draft').map(event => ({
    ...publicFields(event), status: 'none', guests: [], posts: [], canReadThread: false,
    interactionPaused: false, checkedIn: false
  }))
}

export function visitorPreview(state: State, viewer: string, now: string): Session {
  const profiles = profilesFor(state)
  const me = { ...profiles[viewer], saved: [], following: [], interests: [], blocked: [] }

  return { sequence: 0, now, me, profiles, events: publicListings(state), notices: [], announcements: {}, questions: {}, reports: [] }
}

function visibleDetails(event: Occurrence, viewer: string, admitted: boolean) {
  if (event.hostId === viewer || event.privacy === 'public' || admitted) return event

  return { ...event, venue: '', description: '' }
}

function listing(ctx: Context, event: Occurrence): Listing {
  const { state, actor: { id: viewer }, now } = ctx
  const guest = guestOf(event, viewer)
  const interactionPaused = blocked(state, viewer, event.hostId)
  const admitted = canReadThread(event, viewer, now, interactionPaused)
  const details = visibleDetails(event, viewer, admitted)
  const status = guest?.status === 'declined' ? 'none' : guest?.status || 'none'

  return {
    ...publicFields(details), interactionPaused, canReadThread: admitted, status, responseRevision: guest?.responseRevision,
    sourceId: interactionPaused ? undefined : event.sourceId,
    goingList: goingList(ctx, event, guest),
    guests: viewer === event.hostId ? event.guests.filter(item => item.status !== 'declined') : [],
    posts: admitted ? event.posts.filter(post => !blocked(state, viewer, post.author)) : [],
    checkedIn: Boolean(guest?.checkedIn), attendance: event.attendance[viewer]
  }
}

function reviewQueue(state: State, now: string) {
  return state.reports.map(({ reporter: _, ...report }) => {
    if (report.kind) return { ...report, canCancel: false, canHide: Boolean(companyPostText(state, report, now)) }

    const event = state.events.find(item => item.id === report.eventId)
    const canCancel = event?.state === 'published' && !hasEnded(event, now)
    const canHide = Boolean(event?.posts.some(post => post.id === report.postId))
    const eventTitle = event?.privacy === 'public' ? report.eventTitle : 'Private event'

    return { ...report, eventTitle, eventRevision: event?.revision, canCancel, canHide }
  })
}

function pilotCounts(state: State, now: string): Pilot {
  const visits = new Map<string, string[]>()
  const completed = state.events.filter(event =>
    event.privacy === 'public' && event.state === 'published' && hasEnded(event, now))

  for (const event of completed) {
    for (const guest of event.guests.filter(item => item.checkedIn)) {
      const hosts = visits.get(guest.id) || []
      visits.set(guest.id, [...hosts, event.hostId])
    }
  }
  const histories = Array.from(visits.values())
  return {
    checkIns: histories.flat().length, visitors: histories.length,
    repeatVisitors: histories.filter(hosts => hosts.length > 1).length,
    multipleHosts: histories.filter(hosts => new Set(hosts).size > 1).length
  }
}

export function project(state: State, viewer: string, now: string): Session {
  const me = getMember(state, viewer)
  const profiles = profilesFor(state, viewer)
  const events = state.events.filter(event => canRead(event, viewer))
    .map(event => listing({ state, actor: me, now }, event))
  const reports = me.kind === 'team' ? reviewQueue(state, now) : []
  const notices = state.notices.filter(item => item.recipient === viewer)
    .map(({ recipient: _, ...notice }) => notice)

  const questions = fanQuestions(state, me)
  const announcements = announcementsFor(state, viewer, now)
  const pilot = me.kind === 'team' ? pilotCounts(state, now) : undefined

  return { sequence: state.sequence, now, me, profiles, events, notices, reports, questions, announcements, pilot }
}

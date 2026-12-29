import { commandSchema, type Action, type Command, type Receipt } from '../commands'
import { localNow } from '../time'

import { post, relationship, removePost, setSaved } from './community'
import { cancelEvent, createEvent, discard, editEvent, publish, setLock } from './events'
import { ask, closeQuestion, publishAnnouncement, removeAnnouncement, vote } from './fans'
import { shareRsvp } from './going'
import { manageGuest, recordAttendance, rsvp } from './guests'
import { ensure, getMember, Rejected, type Context, type Result, type State } from './model'
import { report, review } from './reports'
import { project } from './view'

export { project, commandSchema, Rejected }
export { publicListings, visitorPreview } from './view'
export { seed } from './seed'
export type { State }

type Hosting = Extract<Command, { type: 'create' | 'edit' | 'publish' | 'discard' | 'cancel' | 'guest' | 'lock' }>
type Community = Action<'save' | 'block' | 'follow' | 'post' | 'removePost' | 'report' | 'reportCompanyPost'>

function host(ctx: Context, action: Hosting) {
  switch (action.type) {
    case 'create': return createEvent(ctx, action)
    case 'edit': return editEvent(ctx, action)
    case 'publish': return publish(ctx, action)
    case 'discard': return discard(ctx, action)
    case 'cancel': return cancelEvent(ctx, action)
    case 'guest': return manageGuest(ctx, action)
    case 'lock': return setLock(ctx, action)
  }
}

function community(ctx: Context, action: Community) {
  switch (action.type) {
    case 'save': return setSaved(ctx, action)
    case 'block':
    case 'follow': return relationship(ctx, action)
    case 'post': return post(ctx, action)
    case 'removePost': return removePost(ctx, action)
    case 'report':
    case 'reportCompanyPost': return report(ctx, action)
  }
}

function markRead(ctx: Context, action: Action<'read'>) {
  const inbox = ctx.state.notices.filter(item => item.recipient === ctx.actor.id)
  const index = inbox.findIndex(item => item.id === action.noticeId)
  ensure(index >= 0, 'This notice is no longer in your inbox.')

  const selected = action.all ? inbox.slice(index) : [inbox[index]]
  for (const item of selected) item.read = true

  return { message: '' }
}

function updateProfile({ actor }: Context, action: Action<'profile' | 'interests'>) {
  const key = action.type === 'profile' ? 'profileRevision' : 'interestsRevision'
  ensure(action.revision === (actor[key] || 1), 'These settings changed. Reload before saving.')

  if (action.type === 'profile') {
    const { name, city, bio } = action
    Object.assign(actor, { name, city, bio })
  }
  if (action.type === 'interests') actor.interests = Array.from(new Set(action.categories))
  actor[key] = action.revision + 1

  return { message: 'Preferences saved.' }
}

function applyMember(ctx: Context, action: Exclude<Command, Hosting | { type: 'review' }>) {
  switch (action.type) {
    case 'rsvp': return rsvp(ctx, action)
    case 'shareRsvp': return shareRsvp(ctx, action)
    case 'attendance': return recordAttendance(ctx, action)
    case 'publishAnnouncement': return publishAnnouncement(ctx, action)
    case 'removeAnnouncement': return removeAnnouncement(ctx, action)
    case 'ask': return ask(ctx, action)
    case 'vote': return vote(ctx, action)
    case 'closeQuestion': return closeQuestion(ctx, action)
    case 'read': return markRead(ctx, action)
    case 'profile':
    case 'interests': return updateProfile(ctx, action)
    default: return community(ctx, action)
  }
}

function dispatch(ctx: Context, action: Command): Result {
  if (action.type === 'review') return review(ctx, action)
  ensure(ctx.actor.kind !== 'team', 'Use a personal or organizer profile.')
  switch (action.type) {
    case 'create':
    case 'edit':
    case 'publish':
    case 'discard':
    case 'cancel':
    case 'guest':
    case 'lock': return host(ctx, action)
    default: return applyMember(ctx, action)
  }
}

export function execute(state: State, viewer: string, input: unknown, now = localNow()): Receipt {
  const result = commandSchema.safeParse(input)
  if (!result.success) throw new Rejected(`Check ${String(result.error.issues[0].path.at(-1) || 'the form')} and try again.`)
  const actor = getMember(state, viewer)
  const receipt = dispatch({ actor, now, state }, result.data)
  state.sequence++

  return { ...receipt, session: project(state, viewer, now) }
}

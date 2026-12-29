import { addUnique, without } from '../catalog'
import type { Action } from '../commands'
import { hasEnded } from '../time'

import { updateRegistrations } from './guests'
import { announce, blocked, ensure, getMember, mayDiscuss, notify, readable } from './model'
import type { Context, Occurrence } from './model'

export function setSaved(ctx: Context, action: Action<'save'>) {
  const event = readable(ctx, action.eventId)
  ensure(event.privacy === 'public' && event.state !== 'draft', 'Save a public event.')
  if (action.active) {
    ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'This event is no longer active.')
    ensure(event.hostId !== ctx.actor.id && !blocked(ctx.state, ctx.actor.id, event.hostId), 'This event can’t be saved.')
  }
  const change = action.active ? addUnique : without
  ctx.actor.saved = change(ctx.actor.saved, event.id)
  return { message: action.active ? 'Saved privately.' : 'Removed from Saved.' }
}

function unfollow(ctx: Context, from: string, to: string) {
  const member = getMember(ctx.state, from)
  member.following = without(member.following, to)
  const poll = ctx.state.questions?.[to]
  if (poll) delete poll.votes[from]
}

function setBlock(ctx: Context, { active, profileId, revision }: Action<'block'>) {
  const { actor } = ctx
  ensure(revision === (actor.blockRevisions?.[profileId] || 1), 'Your block settings changed. Review this profile again.')
  if (actor.blocked.includes(profileId) === active) return { message: 'Your settings are up to date.' }

  const change = active ? addUnique : without
  actor.blocked = change(actor.blocked, profileId)
  actor.blockRevisions = { ...actor.blockRevisions, [profileId]: revision + 1 }
  unfollow(ctx, actor.id, profileId)
  unfollow(ctx, profileId, actor.id)
  updateRegistrations(ctx, profileId, active)

  return { message: active ? 'Profile blocked. You can still leave events in My plans.' : 'Profile unblocked.' }
}

export function relationship(ctx: Context, action: Action<'follow' | 'block'>) {
  const other = getMember(ctx.state, action.profileId)
  const { actor } = ctx
  ensure(other.id !== actor.id && other.kind !== 'team', 'Choose another profile.')
  if (action.type === 'block') return setBlock(ctx, action)

  ensure(!blocked(ctx.state, actor.id, other.id), 'You can’t follow this profile.')
  if (action.active) actor.following = addUnique(actor.following, other.id)
  else unfollow(ctx, actor.id, other.id)
  return { message: action.active ? `Following ${other.name}.` : 'Unfollowed.' }
}

function checkPost(ctx: Context, event: Occurrence, action: Action<'post'>) {
  ensure(event.state === 'published' && !hasEnded(event, ctx.now), 'This discussion has ended.')
  ensure(mayDiscuss(event, ctx.actor.id), 'Only confirmed guests can join the discussion.')
  ensure(!blocked(ctx.state, ctx.actor.id, event.hostId), 'You can’t post in this event.')
  if (action.kind === 'update') ensure(event.hostId === ctx.actor.id, 'Only the host can post updates.')
  else ensure(!event.locked, 'The host paused this discussion.')

  const recent = event.posts.filter(post => post.author === ctx.actor.id && post.at === ctx.now)
  ensure(recent.length < 5, 'Give others a chance. Try again in a minute.')
}

export function post(ctx: Context, action: Action<'post'>) {
  const event = readable(ctx, action.eventId)
  checkPost(ctx, event, action)
  event.posts.push({
    id: crypto.randomUUID(), at: ctx.now, author: ctx.actor.id, body: action.body, kind: action.kind
  })
  if (action.kind === 'update') announce(ctx, event)
  if (ctx.actor.id !== event.hostId) notify(ctx, event, event.hostId, 'A guest added to the discussion.')
  return { message: action.kind === 'comment' ? 'Comment posted.' : 'Update sent to guest inboxes.' }
}

export function removePost(ctx: Context, action: Action<'removePost'>) {
  const event = readable(ctx, action.eventId)
  const post = event.posts.find(item => item.id === action.postId)
  ensure(post && (post.author === ctx.actor.id || event.hostId === ctx.actor.id), 'You can’t remove this post.')
  event.posts = event.posts.filter(item => item.id !== action.postId)
  return { message: 'Post removed.' }
}

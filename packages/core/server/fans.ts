import type { CompanyPostTarget, FanQuestion, Member } from '../catalog'
import type { Action } from '../commands'
import { addDays } from '../time'

import { blocked, ensure, type Context, type State } from './model'

export function announcement(id: string, body: string, at: string) {
  return { id, body, at, expires: addDays(at, 7) }
}

function currentAnnouncement(state: State, host: string, now: string) {
  const post = state.announcements?.[host]
  if (post && post.expires > now) return post
}

export function publishAnnouncement({ state, actor, now }: Context, action: Action<'publishAnnouncement'>) {
  ensure(actor.kind === 'company', 'Only organizers can publish announcements.')
  const current = currentAnnouncement(state, actor.id, now)
  ensure(current?.id === action.previousId, 'This announcement changed. Reopen it before publishing.')

  state.announcements ||= {}
  state.announcements[actor.id] = announcement(crypto.randomUUID(), action.body, now)

  return { message: 'Announcement published on your public page.' }
}

export function removeAnnouncement({ state, actor, now }: Context, action: Action<'removeAnnouncement'>) {
  ensure(actor.kind === 'company', 'Only organizers can remove announcements.')
  ensure(currentAnnouncement(state, actor.id, now)?.id === action.announcementId, 'This announcement changed or expired.')
  delete state.announcements![actor.id]

  return { message: 'Announcement removed.' }
}

export function announcementsFor(state: State, viewer: string, now: string) {
  const posts = Object.entries(state.announcements || {})
  return Object.fromEntries(posts.filter(([host, post]) => post.expires > now && !blocked(state, host, viewer)))
}

export function companyPostText(state: State, { kind, profileId, postId }: CompanyPostTarget, now: string) {
  if (kind === 'announcement') {
    const note = currentAnnouncement(state, profileId, now)
    if (note?.id === postId) return note.body
    return
  }

  const poll = state.questions?.[profileId]
  if (poll?.id === postId) return [poll.question, ...poll.options].join('\n')
}

export function ask(ctx: Context, action: Action<'ask'>) {
  ensure(ctx.actor.kind === 'company', 'Only organizers can ask fans a question.')
  ensure(!ctx.state.questions?.[ctx.actor.id], 'Close your current question first.')
  const { question, options } = action
  ensure(options[0].toLowerCase() !== options[1].toLowerCase(), 'Give fans two different choices.')
  ctx.state.questions ||= {}
  ctx.state.questions[ctx.actor.id] = { id: crypto.randomUUID(), question, options, votes: {} }

  return { message: 'Question posted to your profile.' }
}

export function vote(ctx: Context, action: Action<'vote'>) {
  const { actor, state } = ctx
  const entry = state.questions?.[action.profileId]
  ensure(entry?.id === action.questionId, 'This question has closed.')
  ensure(actor.kind === 'person' && actor.following.includes(action.profileId), 'Follow the host to vote.')
  if (action.choice === 'clear') delete entry.votes[actor.id]
  else entry.votes[actor.id] = action.choice

  return { message: action.choice === 'clear' ? 'Vote removed.' : 'Vote counted.' }
}

export function closeQuestion(ctx: Context, action: Action<'closeQuestion'>) {
  const { questions } = ctx.state
  ensure(questions?.[ctx.actor.id]?.id === action.questionId, 'This question has closed.')
  delete questions[ctx.actor.id]

  return { message: 'Question closed.' }
}

export function fanQuestions(state: State, viewer: Member) {
  const results: Record<string, FanQuestion> = {}
  for (const [hostId, entry] of Object.entries(state.questions || {})) {
    if (blocked(state, hostId, viewer.id)) continue

    const { id, question, options, votes } = entry
    const counts: [number, number] = [0, 0]
    for (const choice of Object.values(votes)) counts[choice]++
    results[hostId] = { id, question, options, counts, choice: votes[viewer.id] }
  }
  return results
}

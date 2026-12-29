import type { CompanyPostTarget, SafetyReport } from '../catalog'
import type { Action } from '../commands'

import { cancel } from './events'
import { companyPostText } from './fans'
import { blocked, canRead, canReadThread, ensure, notify, requireCurrent, type Context } from './model'

type Outcome = Action<'review'>['outcome']

function eventTarget({ state, actor, now }: Context, { eventId, postId }: Action<'report'>) {
  const event = state.events.find(item => item.id === eventId)
  const formerGuest = state.notices.some(notice =>
    notice.recipient === actor.id && notice.eventId === eventId && notice.kind === 'access-ended')
  ensure(event && event.state !== 'draft' && (canRead(event, actor.id) || formerGuest), 'This event is unavailable.')
  const eventTitle = event.privacy === 'private' ? 'Private event' : event.title
  const target = { eventId, eventTitle, postId, reportedRevision: event.revision }
  if (!postId) return { event, target }

  const paused = blocked(state, actor.id, event.hostId)
  const post = event.posts.find(item => item.id === postId)
  ensure(canReadThread(event, actor.id, now, paused) && post && !blocked(state, actor.id, post.author), 'That post is unavailable.')

  return { event, target: { ...target, excerpt: post.body } }
}

function companyTarget({ state, actor, now }: Context, action: Action<'reportCompanyPost'>) {
  const { profileId, postId, kind } = action
  ensure(actor.kind === 'person' && !blocked(state, actor.id, profileId), 'That post is unavailable.')
  const excerpt = companyPostText(state, action, now)
  ensure(excerpt, 'That post changed or is no longer available.')

  return { event: undefined, target: { profileId, postId, kind, excerpt } }
}

export function report(ctx: Context, action: Action<'report' | 'reportCompanyPost'>) {
  const { event, target } = action.type === 'report' ? eventTarget(ctx, action) : companyTarget(ctx, action)
  const { reason, details } = action
  const id = crypto.randomUUID()
  ctx.state.reports.unshift({ ...target, id, reason, details, at: ctx.now, reporter: ctx.actor.id })
  notify(ctx, event, ctx.actor.id, `Report ${id.slice(0, 6)} received. Only the review team sees it.`)

  return { message: `Report ${id.slice(0, 6)} received.` }
}

function reviewCompanyPost(ctx: Context, target: CompanyPostTarget, outcome: Outcome) {
  ensure(outcome !== 'cancel', 'A company post cannot cancel an event.')
  if (outcome !== 'hide') return

  ensure(companyPostText(ctx.state, target, ctx.now), 'This post changed or is no longer visible.')
  if (target.kind === 'announcement') delete ctx.state.announcements![target.profileId]
  else delete ctx.state.questions![target.profileId]

  notify(ctx, undefined, target.profileId, `The review team removed your public ${target.kind}.`)
}

function reviewEvent(ctx: Context, report: SafetyReport, action: Action<'review'>) {
  const event = ctx.state.events.find(item => item.id === report.eventId)
  ensure(event, 'Event unavailable.')

  if (action.outcome === 'cancel') {
    requireCurrent(event, action.revision)
    cancel(ctx, event)
    notify(ctx, event, event.hostId, 'The review team cancelled your event. Guests have been notified.')
  }
  if (action.outcome === 'hide') {
    ensure(event.posts.some(item => item.id === report.postId), 'That post is no longer available.')
    event.posts = event.posts.filter(item => item.id !== report.postId)
  }

  return event
}

export function review(ctx: Context, action: Action<'review'>) {
  ensure(ctx.actor.kind === 'team', 'Only the review team can handle reports.')
  const report = ctx.state.reports.find(item => item.id === action.reportId)
  ensure(report && !report.outcome, 'Report already closed or unavailable.')

  const event = report.kind ? undefined : reviewEvent(ctx, report, action)
  if (report.kind) reviewCompanyPost(ctx, report, action.outcome)
  report.outcome = action.outcome
  notify(ctx, event, report.reporter, `Review of report ${report.id.slice(0, 6)} is complete.`)

  return { message: 'Report closed.' }
}

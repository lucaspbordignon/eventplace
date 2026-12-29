'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, ShieldCheck } from 'lucide-react'

import { displayDate, eventPath, profilePath, type Command, type SafetyReport } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Confirm, Empty } from '@/ui/common'

const outcomes = { hide: 'Remove post', cancel: 'Cancel event', dismiss: 'Dismiss report' }
const resolved = { hide: 'Post removed', cancel: 'Event cancelled', dismiss: 'Dismissed' }
type Decision = Extract<Command, { type: 'review' }>
interface ReviewProps { report: SafetyReport; title: string }
const urgent = (report: SafetyReport) => ['Immediate safety concern', 'Private information'].includes(report.reason)

function reviewWarning(report: SafetyReport, decision: Decision) {
  if (decision.outcome === 'hide' && !report.canHide) return 'The reported version is no longer visible. Go back to review the report.'
  if (decision.outcome !== 'cancel') return
  if (!report.canCancel) return 'This event has ended or was already cancelled.'
  if (report.eventRevision !== decision.revision) return 'This event changed. Go back to review the latest details before cancelling.'
}

function ReviewConfirmation({ report, title, decision, close }: ReviewProps & { decision: Decision; close: () => void }) {
  const { submit } = useEventplace()
  const { outcome } = decision
  const warning = reviewWarning(report, decision)

  return (
    <Confirm title={`${outcomes[outcome]}?`} close={close} label={outcomes[outcome]} warning={warning}
      destructive={outcome !== 'dismiss'} confirm={() => !warning && submit(decision)}>
      <div className="stack">
        <strong>{title}</strong>
        {outcome === 'hide' && <p className="prose">{report.excerpt}</p>}
        {outcome === 'cancel' && <p>This closes registration and discussion for everyone. All invited and registered guests get a cancellation notice.</p>}
        <p>This closes report {report.id.slice(0, 6)} and sends a review receipt to the reporter’s inbox.</p>
      </div>
    </Confirm>
  )
}

function ReviewActions({ report, title }: ReviewProps) {
  const [decision, choose] = useState<Decision>()
  if (report.outcome) return <span className="badge mint">{resolved[report.outcome]}</span>
  const target = { type: 'review', reportId: report.id } as const
  const revision = report.eventRevision

  return (
    <div className="row wrap">
      {report.canHide && <button className="btn compact" onClick={() => choose({ ...target, outcome: 'hide' })}>Remove post</button>}
      <button className="btn secondary compact" onClick={() => choose({ ...target, outcome: 'dismiss' })}>Dismiss report</button>
      {report.canCancel && revision && (
        <button className="link-btn danger-text" onClick={() => choose({ ...target, outcome: 'cancel', revision })}>Cancel event</button>
      )}
      {decision && <ReviewConfirmation report={report} title={title} decision={decision} close={() => choose(undefined)} />}
    </div>
  )
}

function ListingChange({ report, title }: ReviewProps) {
  if (!report.canCancel || report.outcome) return null
  if (title !== report.eventTitle) return <p className="hint">Reported as “{report.eventTitle}”. The host has since renamed this event.</p>
  if (!report.reportedRevision || report.reportedRevision === report.eventRevision) return null

  return <p className="hint">The host edited this event after it was reported.</p>
}

function useReviewSubject(report: SafetyReport) {
  const { session } = useEventplace()
  if (report.kind) {
    const company = session.profiles[report.profileId]
    const kind = report.kind === 'announcement' ? 'Announcement' : 'Fan vote'
    const title = `${kind} · ${company.name}`
    return { title, subject: title, href: profilePath(company.id), link: 'View company page' }
  }

  const event = session.events.find(item => item.id === report.eventId && item.privacy === 'public')
  if (!event) return { title: report.eventTitle, subject: report.eventTitle }

  const date = displayDate(event.start)
  return { title: event.title, subject: `${event.title} · ${date}`, date, href: eventPath(event.id), link: 'View public listing' }
}

function ReviewItem({ report }: { report: SafetyReport }) {
  const { title, date, subject, href, link } = useReviewSubject(report)

  return (
    <article className="column panel">
      <div className="spread wrap">
        <span className={`badge ${urgent(report) ? 'blush' : 'butter'}`}>{report.reason}</span>
        <span className="hint">#{report.id.slice(0, 6)} · {displayDate(report.at)}</span>
      </div>
      <div className="stack">
        <h2 className="subheading">{title}</h2>
        {date && <p className="hint">{date} · Lisbon time</p>}
      </div>
      <ListingChange report={report} title={title} />
      {href && <Link href={href} className="line back-link">{link} <ArrowUpRight size={15} /></Link>}
      {report.excerpt && <p className="prose"><b>Reported post:</b> {report.excerpt}</p>}
      {report.postId && !report.outcome && !report.canHide && <p className="hint">The reported version is no longer visible.</p>}
      {report.details && <p className="prose"><b>Details:</b> {report.details}</p>}
      <ReviewActions report={report} title={subject} />
    </article>
  )
}

function PilotSummary() {
  const { session: { pilot } } = useEventplace()
  if (!pilot) return null
  return (
    <aside className="column panel" aria-labelledby="check-ins">
      <h2 className="subheading" id="check-ins">Community check-ins</h2>
      <p className="hint">Completed public events in this demo. Counts use host check-ins. RSVPs and private feedback stay separate.</p>
      <div className="spread">Check-ins <b>{pilot.checkIns}</b></div>
      <div className="spread">Unique visitors <b>{pilot.visitors}</b></div>
      <div className="spread">Came back <b>{pilot.repeatVisitors}</b></div>
      <div className="spread">Visited multiple hosts <b>{pilot.multipleHosts}</b></div>
    </aside>
  )
}

export function ReviewDesk() {
  const { session: { reports }, failure } = useEventplace()
  const [closed, showClosed] = useState(false)
  if (failure) return <Empty heading="h1" title="Review queue offline" text="Reconnect to check reports before taking action." />

  const pending = reports.filter(item => !item.outcome).sort((a, b) => Number(urgent(b)) - Number(urgent(a)))
  const resolved = reports.filter(item => item.outcome)
  const items = closed ? resolved : pending

  return (
    <div className="page-body column gap-large">
      <h1>Safety review</h1>
      <div className="review-columns">
        <section className="column">
          <div className="row">
            <button className="chip" aria-pressed={!closed} onClick={() => showClosed(false)}>Open · {pending.length}</button>
            <button className="chip" aria-pressed={closed} onClick={() => showClosed(true)}>Closed · {resolved.length}</button>
          </div>
          {!items.length && (
            <Empty title={closed ? 'No decisions yet' : 'Queue is clear'} text="Reports about events, discussions and company posts appear here." />
          )}
          {items.map(report => <ReviewItem key={report.id} report={report} />)}
        </section>
        <div className="column">
          <aside className="column panel" aria-labelledby="review-guidance">
            <h2 className="subheading line" id="review-guidance"><ShieldCheck />Human review</h2>
            <p>Prioritize safety concerns and exposed private information. Verify context before acting. Escalate real emergencies to local responders.</p>
            <p className="hint">Local demo only. The review team sees reported text and public listings. It has no access to guest lists.</p>
          </aside>
          <PilotSummary />
        </div>
      </div>
    </div>
  )
}

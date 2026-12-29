'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Copy, Download, Flag, Share2, Users } from 'lucide-react'

import {
  eventPath, meetupSource, photo, profilePath, publicLink, reportReasons, type Listing, type Profile, type PublicLink, type ReportTarget
} from '@eventplace/core'
import { useEventplace, useReport, useReportButton, type ReportFormProps } from '@eventplace/core/client'

import { Avatar, Sheet } from '@/ui/common'

export function Follow({ host }: { host: Profile }) {
  const { session: { me }, submit, pending } = useEventplace()
  if (me.id === host.id || host.interactionPaused) return null
  const following = me.following.includes(host.id)

  return (
    <button className={`btn compact ${following ? 'secondary' : ''}`} disabled={pending} aria-pressed={following}
      onClick={() => submit({ type: 'follow', active: !following, profileId: host.id })}>
      {following && <Check size={16} />}{following ? 'Following' : 'Follow'}
    </button>
  )
}

export function HostRow({ host }: { host: Profile }) {
  return (
    <div className="row">
      <Link className="row grow" href={profilePath(host.id)}>
        <Avatar profile={host} />
        <div className="grow">
          <div className="caption muted">Hosted by</div>
          <strong className="line">{host.name} <ArrowUpRight size={16} /></strong>
        </div>
      </Link>
      <Follow host={host} />
    </div>
  )
}

export function PublicEventLink({ plan }: { plan: Listing }) {
  const { session } = useEventplace()
  const source = meetupSource(plan, session)
  if (!source) return null
  const { event, date, hint } = source

  return (
    <Link className="panel stack linked-event" href={eventPath(event.id)}>
      <div className="row">
        <img className="mini-cover" src={photo(event.cover, true)} alt="" />
        <div className="grow">
          <strong>{event.title}</strong>
          <p className="hint">{date}</p>
        </div>
        <ArrowUpRight size={20} />
      </div>
      <p className={event.state === 'cancelled' ? 'warning caption' : 'hint'}>{hint}</p>
    </Link>
  )
}

function SharePanel({ link, close }: { link: PublicLink; close: () => void }) {
  const { flash } = useEventplace()
  const [copied, setCopied] = useState(false)
  const url = new URL(link.path, window.location.origin).href
  async function copy() {
    try {
      await navigator.clipboard.writeText(url)
      setCopied(true)
    } catch {
      flash('Select the link above to copy it.', true)
    }
  }
  async function share() {
    try {
      await navigator.share({ title: link.title, text: link.text, url })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') flash('Try copying the link instead.', true)
    }
  }
  return (
    <Sheet title={link.heading} close={close}>
      <div className="row">
        <img className="mini-cover" src={photo(link.image, true)} alt="" />
        <div className="grow"><h3>{link.title}</h3><p className="hint">{link.hint}</p></div>
      </div>
      <input readOnly aria-label={link.field} className="text-control" value={url} onFocus={e => e.target.select()} />
      <div className="row wrap">
        <button className="btn grow" onClick={copy}>
          {copied ? <Check size={18} /> : <Copy size={18} />}{copied ? 'Link copied' : 'Copy link'}
        </button>
        {typeof navigator.share === 'function' && <button className="btn secondary" onClick={share}><Share2 size={17} />Share</button>}
      </div>
      {link.eventId && (
        <div className="choices">
          <a className="choice row" href={`/api/card/${link.eventId}`} download><Download size={20} />Download invitation</a>
          {link.canMeet && (
            <Link className="choice row" onClick={close} href={`/create?meet=${link.eventId}`}>
              <Users size={20} />Make a private plan with friends
            </Link>
          )}
        </div>
      )}
    </Sheet>
  )
}

export function ShareLink({ target, compact = false }: { target: Listing | Profile; compact?: boolean }) {
  const [open, setOpen] = useState(false)
  const { session } = useEventplace()
  const link = publicLink(target, session)
  if (!link) return null

  return (
    <>
      <button type="button" aria-label={link.label} className={compact ? 'icon-btn secondary' : 'btn secondary'} onClick={() => setOpen(true)}>
        <Share2 size={18} />{!compact && 'Share'}
      </button>
      {open && <SharePanel link={link} close={() => setOpen(false)} />}
    </>
  )
}

export function Report(target: ReportTarget) {
  const { label, start } = useReportButton(target)
  return <button className="link-btn" onClick={start}><Flag size={15} />{label}</button>
}

export function ReportForm(props: ReportFormProps) {
  const { reason, setReason, details, setDetails, disabled, send, warning, retry } = useReport(props)

  return (
    <Sheet title="Tell us what happened" close={props.close}>
      <p className="hint">This goes directly to the Eventplace review team. For immediate danger, contact venue staff or local emergency services. This inbox isn’t monitored continuously.</p>
      <label className="field">Reason
        <select value={reason} onChange={e => setReason(e.target.value as typeof reason)}>
          {reportReasons.map(option => <option key={option}>{option}</option>)}
        </select>
      </label>
      <label className="field">Details (optional)
        <textarea maxLength={500} value={details} placeholder="Keep private information out." onChange={e => setDetails(e.target.value)} />
      </label>
      {warning && <p className="sheet-error" role="alert">{warning}</p>}
      {retry && <button className="btn secondary" onClick={retry}>Reconnect</button>}
      <button className="btn" disabled={disabled} onClick={send}>Send report</button>
    </Sheet>
  )
}

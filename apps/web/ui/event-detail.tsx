'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import {
  ArrowUpRight, CalendarDays, CalendarPlus, CalendarX, Check, Clock, HeartHandshake, LockKeyhole, MapPin, UsersRound
} from 'lucide-react'

import {
  calendarAction, displayDay, hostProfile, locationHint, photo, priceLabel, recommend, registration,
  responseHint, shareable, statusText, timeRange, type Listing
} from '@eventplace/core'
import { useEventplace, useRsvp } from '@eventplace/core/client'

import { CategoryIcon } from '@/ui/brand'
import { CardGrid, Save } from '@/ui/cards'
import { BackLink, Confirm, Empty } from '@/ui/common'
import { Discussion } from '@/ui/discussion'
import { GoingList } from '@/ui/going'
import { HostRow, PublicEventLink, Report, ShareLink } from '@/ui/social'
import { EventManager } from '@/ui/manager'

function Attendance({ event }: { event: Listing }) {
  const { submit } = useEventplace()
  if (event.status !== 'going') return <h2>Event ended</h2>
  if (event.attendance) return <p className="good">Thanks for your private feedback.</p>
  return (
    <div className="stack">
      <h2>Did you make it?</h2><p className="hint">Your answer stays private.</p>
      <div className="row">
        {(['yes', 'no'] as const).map(answer => (
          <button key={answer} className="btn grow" onClick={() => submit({ type: 'attendance', eventId: event.id, answer })}>
            {answer === 'yes' ? 'Yes!' : 'I missed it'}
          </button>
        ))}
      </div>
    </div>
  )
}

function ResponseButtons({ event, response }: { event: Listing; response: ReturnType<typeof registration> }) {
  const router = useRouter()
  const { pending, leave, invite, label, respond, decline, dialog, notice } = useRsvp(event, response, () => router.replace('/plans'))

  return (
    <>
      {leave && <strong className="line good"><Check size={19} />{statusText[event.status]}{event.checkedIn && ' · Checked in'}</strong>}
      <p className="hint">{responseHint(event)}</p>
      <button className={`btn large ${leave ? 'secondary' : 'sunny'}`} disabled={pending} onClick={respond}>
        {label}{!leave && <ArrowUpRight size={19} />}
      </button>
      {invite && <button className="link-btn" onClick={decline}>Decline invitation</button>}
      {dialog && <Confirm {...dialog} destructive>{notice}</Confirm>}
    </>
  )
}

function Rsvp({ event }: { event: Listing }) {
  const { session: { me, now, sequence }, failure } = useEventplace()
  if (!sequence) return <p className="hint">{failure ? 'Reconnect to RSVP.' : 'Checking your RSVP…'}</p>
  const response = registration(event, me, now)
  if (response.mode === 'past') return <Attendance event={event} />
  if (response.mode === 'closed') return (
    <>
      <h2>{response.label}</h2>
      {event.state === 'cancelled' && <p className="hint">{responseHint(event)}</p>}
    </>
  )

  return <ResponseButtons key={event.id} event={event} response={response} />
}

function ResponseCard({ event }: { event: Listing }) {
  const { session } = useEventplace()
  const active = shareable(event, session.now)
  const calendar = calendarAction(event, session.now)
  const CalendarIcon = event.state === 'cancelled' ? CalendarX : CalendarPlus
  if (session.me.id === event.hostId) {
    return (
      <aside className="response-card panel column">
        <h2 className="subheading">You’re hosting</h2>
        <Link className="btn" href={`/manage/${event.id}`}>Manage event <ArrowUpRight size={18} /></Link>
      </aside>
    )
  }

  return (
    <aside className="response-card panel column">
      <div className="response-price spread wrap">
        <h2 className="subheading">{priceLabel(event.price)}</h2>
        {active && event.full && event.status === 'none' && <span className="badge butter">Waitlist available</span>}
      </div>
      <Rsvp event={event} />
      {calendar && (
        <a className="btn secondary" href={`/api/calendar/${event.id}`} download><CalendarIcon size={18} />{calendar}</a>
      )}
      {event.goingList && <GoingList key={event.id} event={event} />}
    </aside>
  )
}

function KeyDetails({ event }: { event: Listing }) {
  const { session } = useEventplace()
  return (
    <div className="key-details column">
      <div className="row">
        <CalendarDays size={23} />
        <div><strong>{displayDay(event.start, 'long')}</strong>
          <p className="muted">{timeRange(event)}</p>
        </div>
      </div>
      <div className="row">
        <MapPin size={23} />
        <div><strong>{event.venue || event.city}</strong><p className="muted">{locationHint(event, session.now)}</p></div>
      </div>
      {event.solo && <strong className="row"><HeartHandshake size={23} />You can come solo</strong>}
    </div>
  )
}

function Alternatives({ event }: { event: Listing }) {
  const { session } = useEventplace()
  if (event.privacy === 'private') return null
  const alternatives = recommend(session, event)
  if (alternatives.length === 0) return null

  return (
    <section className="column gap-large alternatives">
      <h2>Another night?</h2>
      <CardGrid events={alternatives} />
    </section>
  )
}

function EventInfo({ event }: { event: Listing }) {
  return (
    <div className="event-intro column">
      <div className="spread">
        <div className="line wrap">
          <span className="chip"><CategoryIcon name={event.category} />{event.category}</span>
          {event.privacy === 'private' && <span className="badge"><LockKeyhole size={14} />Invite only</span>}
          {event.state === 'draft' && <span className="badge"><Clock size={14} />Draft</span>}
        </div>
        <strong className="event-price">{priceLabel(event.price)}</strong>
      </div>
      <h1>{event.title}</h1>
      <KeyDetails event={event} />
      <PublicEventLink plan={event} />
    </div>
  )
}

export function EventPage({ id, manage = false }: { id: string; manage?: boolean }) {
  const { session } = useEventplace()
  const event = session.events.find(item => item.id === id)
  if (!event) return (
    <Empty heading="h1" title="This event isn’t available" text="It may be private, or your invitation may have changed.">
      <Link className="btn" href="/">Explore events</Link>
    </Empty>
  )
  if (manage && event.hostId === session.me.id) return <EventManager event={event} />
  return (
    <div className="event-page">
      <div className="event-hero">
        <img className="event-cover" src={photo(event.cover)} alt="" />
        <div className="spread event-toolbar">
          <BackLink />
          <div className="row"><ShareLink target={event} /><Save event={event} variant="secondary" /></div>
        </div>
      </div>
      <div className="event-content">
        <EventInfo event={event} />
        <ResponseCard event={event} />
        <div className="event-more column gap-large">
          <HostRow host={hostProfile(session, event)} />
          {event.description && <section className="stack"><h2 className="subheading">About this event</h2><p className="prose">{event.description}</p></section>}
          {event.canReadThread && <Discussion event={event} />}
          {!event.canReadThread && !event.interactionPaused && event.state === 'published' && (
            <p className="line hint"><UsersRound size={17} />The discussion is for confirmed guests.</p>
          )}
          {event.state !== 'draft' && <div className="muted"><Report eventId={event.id} /></div>}
        </div>
      </div>
      <Alternatives event={event} />
    </div>
  )
}

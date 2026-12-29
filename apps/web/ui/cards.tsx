'use client'

import Link from 'next/link'
import { Heart, LockKeyhole, MapPin } from 'lucide-react'

import { canSave, clock, displayDay, eventPath, hasEnded, photo, priceLabel, statusText, type Listing } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

export function Save({ event, variant = '' }: { event: Listing; variant?: string }) {
  const { session, submit, pending } = useEventplace()
  const saved = session.me.saved.includes(event.id)
  if (!canSave(event, session)) return null

  return (
    <button className={`save icon-btn ${variant}`} disabled={pending} aria-pressed={saved}
      aria-label={`${saved ? 'Unsave' : 'Save'} ${event.title}`}
      onClick={() => submit({ type: 'save', eventId: event.id, active: !saved })}>
      <Heart size={20} strokeWidth={2} fill={saved ? 'currentColor' : 'none'} />
    </button>
  )
}

export function DateStamp({ start }: { start: string }) {
  return (
    <span className="date-stamp">
      <span>{displayDay(start, 'month')}</span>
      <b className="display">{displayDay(start, 'number')}</b>
    </span>
  )
}

export function EventLabel({ event }: { event: Listing }) {
  const { session } = useEventplace()
  if (event.state === 'cancelled') return <span className="badge blush">Cancelled</span>
  if (event.state === 'draft') return <span className="badge">Draft</span>
  if (hasEnded(event, session.now)) return <span className="badge">{event.checkedIn ? 'Checked in' : 'Ended'}</span>
  if (event.status === 'going') return <span className="badge mint">Going</span>
  if (event.status !== 'none') return <span className="badge butter">{statusText[event.status]}</span>
  if (event.full) return <span className="badge butter">Waitlist</span>
  return null
}

type CardHeading = 'h2' | 'h3'

export function EventCard({ event, heading: Heading = 'h3', manage }: { event: Listing; heading?: CardHeading; manage?: boolean }) {
  return (
    <article className="event-card">
      <Link href={manage ? `/manage/${event.id}` : eventPath(event.id)} className="card-link">
        <div className="card-image">
          <img src={photo(event.cover, true)} alt="" loading="lazy" />
          <DateStamp start={event.start} />
          <div className="card-badges">
            <EventLabel event={event} />
            {event.privacy === 'private' && <span className="badge"><LockKeyhole size={13} />Private</span>}
          </div>
        </div>
        <div className="card-copy">
          <Heading className="subheading">{event.title}</Heading>
          <div className="line muted">
            <MapPin size={15} /><span className="ellipsis">{event.venue || event.city}</span>
          </div>
          <div className="line card-facts">
            <span>{clock(event.start)}</span><span aria-hidden>·</span>
            <strong>{priceLabel(event.price)}</strong>
          </div>
        </div>
      </Link>
      <Save event={event} variant="card-save" />
    </article>
  )
}

export function CardGrid({ events, heading, manage }: { events: Listing[]; heading?: CardHeading; manage?: boolean }) {
  return (
    <div className="event-grid">
      {events.map(event => <EventCard key={event.id} event={event} heading={heading} manage={manage} />)}
    </div>
  )
}

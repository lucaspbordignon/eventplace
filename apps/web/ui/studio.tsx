'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowUpRight, CalendarDays, ChevronRight, LockKeyhole, Plus, Users } from 'lucide-react'

import {
  collection, displayDate, photo, profilePath, rosterCounts, type Listing
} from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'
import { BackLink, Empty } from '@/ui/common'
import { AskFans, CompanyAnnouncements } from '@/ui/fans'
import { EventManager } from '@/ui/manager'
import { ProfileEditor } from '@/ui/profile'
import { ShareLink } from '@/ui/social'
import { studioPath, studioTab, studioTabs, type StudioTab } from '@/ui/studio-bar'

function StudioRow({ event }: { event: Listing }) {
  const { going, pending, waiting, attended } = rosterCounts(event)
  return (
    <Link className="studio-row" href={`/studio/events/${event.id}`}>
      <img src={photo(event.cover, true)} alt="" />
      <div className="stack grow">
        <span className="line caption muted"><CalendarDays size={15} />{displayDate(event.start)}</span>
        <h3>{event.title}</h3>
        <span className="ellipsis caption muted">{event.venue} · {event.city}</span>
      </div>
      <div className="line wrap">
        {event.privacy === 'private' && <span className="badge"><LockKeyhole size={14} />Invite only</span>}
        {pending > 0 && <span className="badge butter">{pending} to approve</span>}
        {waiting > 0 && <span className="badge">{waiting} waiting</span>}
      </div>
      <div className="studio-attendance">
        <strong className="line"><Users size={17} />{going} / {event.capacity}</strong>
        <small className="muted">{attended} checked in</small>
      </div>
      <span className="icon-btn soft"><ChevronRight size={19} /></span>
    </Link>
  )
}

function StudioSummary({ events }: { events: Listing[] }) {
  const { session: { me } } = useEventplace()
  const rosters = events.map(rosterCounts)
  const sum = (key: 'going' | 'waiting' | 'pending') => rosters.reduce((count, roster) => count + roster[key], 0)
  const stats = [['Live events', events.length], ['Going', sum('going')], ['Waitlisted', sum('waiting')], ['Requests', sum('pending')]]

  return (
    <section className="studio-summary">
      <div className="row">
        <Flower size={52} />
        <div className="grow">
          <h2 className="subheading">{me.name}</h2>
          <Link className="line caption" href={profilePath(me.id)}>View public page <ArrowUpRight size={16} /></Link>
        </div>
      </div>
      <div className="roster-stats">
        {stats.map(([label, count]) => <div key={label}><span className="hint">{label}</span><strong>{count}</strong></div>)}
      </div>
    </section>
  )
}

function useHostedEvents() {
  const { session } = useEventplace()
  const events: Record<StudioTab, Listing[]> = { Upcoming: [], Drafts: [], Past: [], Cancelled: [] }
  for (const event of collection(session, 'hosting')) {
    events[studioTab(event, session.now)].push(event)
  }
  events.Past.reverse()

  return events
}

export function HostStudio() {
  const events = useHostedEvents()
  const requested = useSearchParams().get('tab')
  const tab = studioTabs.find(name => name.toLowerCase() === requested) || 'Upcoming'
  const select = (name: StudioTab) => window.history.replaceState(null, '', studioPath(name))

  return (
    <div className="page-body column gap-large">
      <div className="spread wrap">
        <h1>Your events</h1>
        <Link className="btn" href="/studio/create"><Plus size={20} />Create event</Link>
      </div>
      <StudioSummary events={events.Upcoming} />
      <div className="line wrap">
        {studioTabs.map(name => (
          <button className="chip" key={name} aria-pressed={name === tab} onClick={() => select(name)}>
            {name} · {events[name].length}
          </button>
        ))}
      </div>
      <div className="column">
        {events[tab].map(event => <StudioRow key={event.id} event={event} />)}
        {!events[tab].length && <Empty title="Nothing here yet" text="Create a date or choose a different view." />}
      </div>
    </div>
  )
}

export function CompanyPage() {
  const { session: { me } } = useEventplace()

  return (
    <div className="page-body column gap-large">
      <div className="spread wrap"><h1>Company page</h1><ShareLink target={me} /></div>
      <div className="manager-columns">
        <ProfileEditor />
        <div className="column"><CompanyAnnouncements /><AskFans /></div>
      </div>
    </div>
  )
}

export function StudioEvent({ id }: { id: string }) {
  const { session } = useEventplace()
  const event = session.events.find(item => item.id === id && item.hostId === session.me.id)
  if (event) return <EventManager event={event} />

  return (
    <div className="column">
      <BackLink href="/studio">All events</BackLink>
      <Empty heading="h1" title="Check your organizer profile" text="Choose the team that owns this event to manage it." />
    </div>
  )
}

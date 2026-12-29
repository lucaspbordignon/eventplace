'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowUpRight, Check, Copy, Plus, Search, SquarePen, UserPlus } from 'lucide-react'

import {
  availableInvites, displayDate, eventPath, guestCommand, guestLabel, invitationHint,
  management, photo, rosterCounts, type Guest, type Listing
} from '@eventplace/core'
import { useEndEvent, useEventplace, useGuestActions, useRoster } from '@eventplace/core/client'

import { Avatar, BackLink, Confirm, Empty, Sheet } from '@/ui/common'
import { Discussion, PostComposer } from '@/ui/discussion'
import { Editor } from '@/ui/editor'
import { ListSettingsButton } from '@/ui/guest-list'
import { PublicEventLink, ShareLink } from '@/ui/social'
import { studioPath, studioTab } from '@/ui/studio-bar'

interface EventProps { event: Listing }

function InvitePanel({ event, close }: EventProps & { close: () => void }) {
  const { session, submit, pending } = useEventplace()
  const people = availableInvites(session, event)

  return (
    <Sheet title="Invite guests" close={close}>
      <p className="hint">{invitationHint(event)}</p>
      <div className="choices">
        {!people.length && <p>All available demo guests are on the list.</p>}
        {people.map(person => (
          <button key={person.id} className="choice row" disabled={pending}
            onClick={() => submit(guestCommand(event, person.id, 'invite'))}>
            <Avatar profile={person} /><span className="grow">{person.name}</span><Plus size={20} />
          </button>
        ))}
      </div>
    </Sheet>
  )
}

function GuestActions({ event, guest }: EventProps & { guest: Guest }) {
  const { person, primary, pending, run, show, dialog, notice } = useGuestActions(event, guest)

  return (
    <div className="row wrap">
      {primary && (
        <button className={`btn compact ${primary.action === 'approve' ? '' : 'secondary'}`} disabled={pending}
          aria-label={primary.name} onClick={run}>
          {guest.checkedIn && <Check size={16} />}{primary.label}
        </button>
      )}
      <button className="link-btn danger-text" aria-label={`Remove ${person.name}`} onClick={show}>Remove</button>
      {dialog && <Confirm {...dialog} destructive>{notice}</Confirm>}
    </div>
  )
}

function GuestRoster({ event, active }: EventProps & { active: boolean }) {
  const { guests, profiles, query, search, searchable, empty } = useRoster(event)
  const [inviting, setInviting] = useState(false)

  return (
    <section className="panel column">
      <div className="spread wrap">
        <h2 className="subheading">Guest list</h2>
        {active && event.privacy === 'private' && (
          <button className="btn compact secondary" onClick={() => setInviting(true)}>
            <UserPlus size={18} />{event.state === 'draft' ? 'Add guests' : 'Invite'}
          </button>
        )}
      </div>
      {active && event.state === 'draft' && <p className="hint">{invitationHint(event)}</p>}
      {(active || event.state === 'draft') && <ListSettingsButton event={event} />}
      {searchable && (
        <div className="row guest-search">
          <Search size={17} /><input aria-label="Find a guest" type="search" value={query} placeholder="Find a guest" onChange={e => search(e.target.value)} />
        </div>
      )}
      {!guests.length && <p className="hint" role="status">{empty}</p>}
      {guests.map(guest => {
        const person = profiles[guest.id]
        return (
          <div className="spread wrap roster-person" key={guest.id}>
            <div className="row"><Avatar profile={person} />
              <div><strong>{person.name}</strong><p className="hint">{guestLabel(event, guest, person)}</p></div>
            </div>
            {active && <GuestActions event={event} guest={guest} />}
          </div>
        )
      })}
      {inviting && <InvitePanel event={event} close={() => setInviting(false)} />}
    </section>
  )
}

function EventLifecycle({ event }: EventProps) {
  const { session, submit, pending } = useEventplace()
  const router = useRouter()
  const back = session.me.kind === 'company' ? studioPath('Drafts') : '/plans?tab=hosting'
  const { action, show, dialog, summary, notice } = useEndEvent(event, () => router.replace(back))
  const publish = () => submit({ type: 'publish', eventId: event.id, revision: event.revision })

  return (
    <>
      {event.state === 'draft' && <button className="btn sunny" disabled={pending} onClick={publish}>Publish event</button>}
      <button className="link-btn danger-text" onClick={show}>{action}</button>
      {dialog && (
        <Confirm {...dialog} destructive>
          <div className="stack"><strong>{summary}</strong><p>{notice}</p></div>
        </Confirm>
      )}
    </>
  )
}

function EventSummary({ event, edit, active }: EventProps & { edit: () => void; active: boolean }) {
  const { session } = useEventplace()
  const studio = session.me.kind === 'company'
  const copyUrl = `${studio ? '/studio' : ''}/create?duplicate=${event.id}`

  return (
    <div className="manager-head">
      <img className="manager-cover" src={photo(event.cover, true)} alt="" />
      <div className="column grow">
        <div className="line">
          <span className="badge butter">{event.privacy === 'private' ? 'Invite only' : 'Public'}</span>
          <span className="badge">{management(event, session.now).label}</span>
        </div>
        <h1>{event.title}</h1>
        <p>{displayDate(event.start)} · {event.venue}</p>
        <div className="row wrap">
          {active && <button className="btn compact" onClick={edit}><SquarePen size={16} /> Edit event</button>}
          <Link className="btn secondary compact" href={copyUrl}><Copy size={16} />Duplicate</Link>
          <ShareLink target={event} compact />
          {active && <EventLifecycle key={event.state} event={event} />}
        </div>
      </div>
    </div>
  )
}

export function RosterStats({ event }: EventProps) {
  const counts = rosterCounts(event)
  return (
    <div className="roster-stats">
      <div><span className="hint">Going</span><strong>{counts.going} / {event.capacity}</strong></div>
      <div><span className="hint">Waitlist</span><strong>{counts.waiting}</strong></div>
      <div><span className="hint">Requests</span><strong>{counts.pending}</strong></div>
      <div><span className="hint">Checked in</span><strong>{counts.attended}</strong></div>
    </div>
  )
}

export function EventManager({ event }: EventProps) {
  const { session } = useEventplace()
  const [editing, setEditing] = useState(false)
  const studio = session.me.kind === 'company'
  const { live, editable, rosterOpen } = management(event, session.now)
  const back = studio ? studioPath(studioTab(event, session.now)) : '/plans?tab=hosting'

  if (editing && editable) return <Editor key={event.id} current={event} done={() => setEditing(false)} />
  return (
    <div className="column manager-page">
      <div className="spread">
        <BackLink href={back}>{studio ? 'All events' : 'My plans'}</BackLink>
        {event.privacy === 'public' && event.state === 'published' && (
          <Link className="line caption" href={eventPath(event.id)}>View event <ArrowUpRight size={16} /></Link>
        )}
      </div>
      <EventSummary event={event} edit={() => setEditing(true)} active={editable} />
      <PublicEventLink plan={event} />
      <RosterStats event={event} />
      <div className="manager-columns">
        <GuestRoster key={event.state} event={event} active={rosterOpen} />
        <div className="column">
          {event.state === 'draft' && <Empty title="Still a draft" text="Publish to open RSVPs and send invitations." />}
          {event.state === 'cancelled' && <Empty title="Event cancelled" text="Guest inboxes have been updated. Make a copy to plan a new date." />}
          {live && (
            <section className="panel column">
              <h2 className="subheading">Announce an update</h2>
              <PostComposer event={event} kind="update" />
            </section>
          )}
          {event.canReadThread && <div className="panel"><Discussion event={event} /></div>}
        </div>
      </div>
    </div>
  )
}

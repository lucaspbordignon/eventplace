'use client'

import { useState, type FormEvent } from 'react'
import { useRouter } from 'next/navigation'
import { CalendarDays, Check, Globe2, ImagePlus, LockKeyhole, MapPin } from 'lucide-react'

import {
  addDays, categories, cities, covers, displayDate, displayDay, editorSource, photo, priceLabel,
  toggleItem, validDate, type Category, type City, type Cover, type Listing
} from '@eventplace/core'
import { useEditor, useEventplace } from '@eventplace/core/client'

import { Avatar, BackLink, Empty, Sheet, Switch } from '@/ui/common'
import { ListAudience } from '@/ui/guest-list'

type Editor = ReturnType<typeof useEditor>

function CoverPicker({ current, select, close }: { current: Cover; select: (key: Cover) => void; close: () => void }) {
  return (
    <Sheet title="Pick a cover" close={close}>
      <div className="cover-grid">
        {covers.map(name => (
          <button key={name} type="button" aria-label={`Use ${name} cover`} aria-pressed={current === name}
            onClick={() => { select(name); close() }}>
            <img src={photo(name, true)} alt="" loading="lazy" />
            {current === name && <Check size={22} />}
          </button>
        ))}
      </div>
    </Sheet>
  )
}

function EventPreview({ editor }: { editor: Editor }) {
  const [open, setOpen] = useState(false)
  const { event, patch } = editor

  return (
    <aside className="editor-preview column">
      <button type="button" className="editor-cover" onClick={() => setOpen(true)}>
        <img src={photo(event.cover)} alt="" />
        <span className="btn secondary compact"><ImagePlus size={17} />Change cover</span>
      </button>
      <div className="spread wrap">
        <span className="badge butter">{event.privacy === 'public' ? 'Public' : 'Invite only'}</span>
        <strong>{priceLabel(event.price)}</strong>
      </div>
      <h2>{event.title.trim() || 'Your event name'}</h2>
      <div className="stack muted">
        {validDate(event.start) && <span className="line"><CalendarDays size={18} />{displayDate(event.start)}</span>}
        <span className="line"><MapPin size={18} />{event.venue || event.city}</span>
      </div>
      {open && <CoverPicker current={event.cover} select={cover => patch({ cover })} close={() => setOpen(false)} />}
    </aside>
  )
}

function Audiences({ editor, editing }: { editor: Editor; editing: boolean }) {
  const { event, setPrivacy, invite, guests, people, audienceLocked } = editor
  const personal = event.privacy === 'private'
  return (
    <section className="column">
      <h2 className="subheading">Who’s invited?</h2>
      <div className="row wrap">
        <button type="button" className="chip" disabled={audienceLocked && personal} aria-pressed={!personal} onClick={() => setPrivacy('public')}>
          <Globe2 size={17} />Everyone
        </button>
        <button type="button" className="chip" disabled={audienceLocked && !personal} aria-pressed={personal} onClick={() => setPrivacy('private')}>
          <LockKeyhole size={17} />Invite only
        </button>
      </div>
      <p className="hint">{personal ? 'Only invited guests see this plan. Approve requests to reveal the venue and full details.' : 'Anyone can discover and share this event. Keep private addresses out.'} You can’t switch between public and invite only after saving.</p>
      {personal && !editing && (
        <div className="row wrap">
          {people.map(person => (
            <button key={person.id} type="button" className="chip" aria-pressed={guests.includes(person.id)}
              onClick={() => invite(toggleItem(guests, person.id))}>
              <Avatar profile={person} size="tiny" />{person.name}
            </button>
          ))}
        </div>
      )}
      <ListAudience field={editor.list} />
    </section>
  )
}

function Schedule({ editor, current, companion }: { editor: Editor; current?: Listing; companion?: Listing }) {
  const { session } = useEventplace()
  const { event, patch, dates, repeat } = editor
  const keepStart = editor.list.changed && event.start === current?.start && event.start < session.now
  const minimum = keepStart ? event.start : session.now

  return (
    <section className="column">
      <h2 className="subheading">When and where</h2>
      <div className="field-group schedule-fields">
        <label className="field">Start · Lisbon time
          <input type="datetime-local" required min={minimum} value={event.start} onChange={e => patch({ start: e.target.value })} />
        </label>
        <label className="field">Duration (minutes)
          <input type="number" required min="15" max="1440" value={event.duration || ''} onChange={e => patch({ duration: Number(e.target.value) })} />
        </label>
      </div>
      {!current && !companion && (
        <label className="field">Repeat
          <select value={dates} onChange={e => repeat(Number(e.target.value))}>
            <option value="1">One date</option>
            {[2, 3, 4].map(n => <option key={n} value={n}>Weekly · {n} dates in total</option>)}
          </select>
          {dates > 1 && validDate(event.start) && (
            <span className="hint">{Array.from({ length: dates }, (_, i) => displayDay(addDays(event.start, 7 * i))).join(' · ')}. Manage each date separately.</span>
          )}
        </label>
      )}
      <div className="field-group">
        <label className="field">Venue
          <input required maxLength={100} value={event.venue} onChange={e => patch({ venue: e.target.value })} placeholder="Place or meeting point" />
        </label>
        <label className="field">City
          <select value={event.city} onChange={e => patch({ city: e.target.value as City })}>
            {cities.map(city => <option key={city}>{city}</option>)}
          </select>
        </label>
      </div>
    </section>
  )
}

function AboutFields({ editor }: { editor: Editor }) {
  const { event, patch } = editor
  return (
    <section className="column">
      <label className="field">Event name
        <input required maxLength={70} placeholder="Give your plan a name" value={event.title} onChange={e => patch({ title: e.target.value })} />
      </label>
      <label className="field">Category
        <select value={event.category} onChange={e => patch({ category: e.target.value as Category })}>
          {categories.map(name => <option key={name}>{name}</option>)}
        </select>
      </label>
      <label className="field">About this event
        <textarea required maxLength={1400} rows={4} value={event.description} onChange={e => patch({ description: e.target.value })}
          placeholder="What’s happening? Tell a first-timer how to find the group." />
      </label>
    </section>
  )
}

function Admission({ editor }: { editor: Editor }) {
  const { event, patch } = editor
  return (
    <section className="column">
      <h2 className="subheading">Guest details</h2>
      <div className="field-group">
        <label className="field">Capacity
          <input required type="number" min={1} max={100000} value={event.capacity || ''} onChange={e => patch({ capacity: Number(e.target.value) })} />
          <span className="hint">Waitlist opens when full.</span>
        </label>
        <label className="field">Price at the door (€)
          <input required type="number" min={0} max={10000} step="0.01" value={Number.isNaN(event.price) ? '' : event.price}
            onChange={e => patch({ price: e.target.valueAsNumber })} />
          <span className="hint">Use 0 for free entry.</span>
        </label>
      </div>
      <Switch checked={event.solo} onChange={solo => patch({ solo })}>Easy to join solo</Switch>
    </section>
  )
}

function EditorActions({ editor, current }: { editor: Editor; current?: Listing }) {
  if (editor.changed) return (
    <div className="column panel" role="alert">
      <strong>This event changed while you were editing.</strong>
      <p>Copy anything you want to keep before loading the latest version.</p>
      <button className="btn secondary" type="button" onClick={editor.reload}>Discard edits and reload</button>
    </div>
  )

  const label = editor.dates > 1 ? `Publish ${editor.dates} dates` : 'Publish event'
  return (
    <div className="row wrap">
      {!current && editor.dates === 1 && <button className="btn secondary" type="submit" name="draft" disabled={editor.pending}>Save draft</button>}
      <button className="btn sunny grow" type="submit" name="publish" disabled={editor.pending}>{current ? 'Save changes' : label}</button>
    </div>
  )
}

export function Editor({ current, companion, copy, done }: { current?: Listing; companion?: Listing; copy?: Listing; done?: () => void }) {
  const router = useRouter()
  const { session: { me } } = useEventplace()
  const editor = useEditor({ current, companion, copy })
  const studio = me.kind === 'company'
  const home = studio ? '/studio' : '/plans'
  const title = current ? 'Edit event' : 'Create event'

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const target = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement
    const id = await editor.save(target?.name === 'draft')
    if (!id) return
    if (done) return done()
    router.push(studio ? `/studio/events/${id}` : `/manage/${id}`)
  }

  return (
    <div className="editor-page">
      {done ? <button type="button" className="link-btn" onClick={done}>Discard edits</button> : <BackLink href={home}>{studio ? 'Host studio' : 'My plans'}</BackLink>}
      <div className="spread wrap editor-heading">
        <h1>{companion ? 'Make a private plan' : title}</h1>
        <span className="line hint"><Avatar profile={me} size="tiny" />Hosting as {me.name}</span>
      </div>
      <form className="editor-grid" onSubmit={submit}>
        <EventPreview editor={editor} />
        <div className="column gap-large">
          <AboutFields editor={editor} />
          <hr className="divider" />
          {companion && (
            <p className="hint">Plan a meetup for {companion.title} · {displayDate(companion.start)}. Your friends RSVP separately to the public event.</p>
          )}
          <Schedule editor={editor} current={current} companion={companion} />
          <hr className="divider" />
          <Audiences editor={editor} editing={Boolean(current)} />
          <hr className="divider" />
          <Admission editor={editor} />
          <EditorActions editor={editor} current={current} />
        </div>
      </form>
    </div>
  )
}

export function CreateEditor({ meet, duplicate }: { meet?: string; duplicate?: string }) {
  const { session } = useEventplace()
  const source = editorSource(session, { meet, duplicate })
  if (!source) return (
    <Empty heading="h1" title="This plan isn’t available" text="The event may have ended, or you may need a different profile.">
      <BackLink href={session.me.kind === 'company' ? '/studio' : '/plans'}>Back to events</BackLink>
    </Empty>
  )

  return <Editor key={[meet, duplicate].join(':')} {...source} />
}

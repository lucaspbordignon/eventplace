'use client'

import Link from 'next/link'
import { ArrowUpRight, Check, MapPin, ShieldCheck, Store, UserRound } from 'lucide-react'

import { categories, cities, demoVisitors, profilePath, publicProfileEvents, type City, type Profile } from '@eventplace/core'
import { useBlock, useEventplace, useInterests, useProfileEditor, type PreferenceConflict } from '@eventplace/core/client'

import { CategoryIcon, Flower } from '@/ui/brand'
import { CardGrid } from '@/ui/cards'
import { switchProfile } from '@/ui/client'
import { Avatar, BackLink, Confirm, Empty } from '@/ui/common'
import { CompanyPosts } from '@/ui/fans'
import { Follow, ShareLink } from '@/ui/social'

export function BlockButton({ profile, named }: { profile: Profile; named?: boolean }) {
  const { label, pending, show, dialog, notice, blocking } = useBlock(profile)

  return (
    <>
      <button className="link-btn" aria-label={named ? `${label} ${profile.name}` : undefined}
        onClick={show} disabled={pending}>{label}</button>
      {dialog && <Confirm {...dialog} destructive={blocking}>{notice}</Confirm>}
    </>
  )
}

export function PublicHost({ id }: { id: string }) {
  const { session } = useEventplace()
  const host = session.profiles[id]
  if (!host?.id || host.kind === 'team') return <Empty heading="h1" title="Profile unavailable" text="Try discovering another event." />
  const events = publicProfileEvents(session, host)
  const own = session.me.id === id
  const blocked = session.me.blocked.includes(id)

  return (
    <div className="column gap-large page-body">
      <div className="spread"><BackLink /><ShareLink target={host} /></div>
      <div className="profile-banner">
        <Avatar profile={host} size="big" />
        <div className="stack grow">
          <span className="line caption"><MapPin size={16} />{host.city}</span>
          <h1>{host.name}</h1>
          <p>{host.bio}</p>
        </div>
        <div className="column">
          {own ? <Link className="btn" href="/profile">Edit profile</Link> : <Follow host={host} />}
          {!own && <BlockButton profile={host} />}
        </div>
      </div>
      <CompanyPosts host={host} />
      <h2>{host.kind === 'person' ? 'Hosting' : 'Upcoming events'}</h2>
      {!blocked && events.length > 0 ? <CardGrid events={events} /> : (
        <Empty title={blocked ? 'Profile blocked' : 'No upcoming public events'} text="You can explore other plans nearby.">
          <Link className="btn" href="/">Discover events</Link>
        </Empty>
      )}
    </div>
  )
}

function ReloadSettings({ warning, reload }: PreferenceConflict) {
  if (!warning) return null

  return (
    <div className="stack">
      <p className="sheet-error" role="alert">{warning}</p>
      <button className="btn secondary" type="button" onClick={reload}>Discard edits and reload</button>
    </div>
  )
}

export function ProfileEditor() {
  const { session: { me } } = useEventplace()
  const { input, patch, disabled, save, warning, reload } = useProfileEditor()

  return (
    <form className="column panel" onSubmit={e => { e.preventDefault(); save() }}>
      <div className="row">
        <Avatar profile={me} size="big" />
        <div className="grow">
          <h2 className="subheading">{me.name}</h2>
          <Link className="link-btn" href={profilePath(me.id)}>View public profile <ArrowUpRight size={15} /></Link>
        </div>
      </div>
      <div className="field-group">
        <label className="field">Display name<input required maxLength={48} value={input.name} onChange={e => patch({ name: e.target.value })} /></label>
        <label className="field">Home city
          <select value={input.city} onChange={e => patch({ city: e.target.value as City })}>{cities.map(item => <option key={item}>{item}</option>)}</select>
        </label>
      </div>
      <label className="field">Bio<textarea maxLength={280} value={input.bio} onChange={e => patch({ bio: e.target.value })} /></label>
      <p className="hint">{me.kind === 'company' ? 'Anyone can see these details on your company page.' : 'These details are public. Your plans, saved events and follows stay private.'}</p>
      <ReloadSettings warning={warning} reload={reload} />
      <button className="btn" disabled={disabled}>Save profile</button>
    </form>
  )
}

function Interests() {
  const { selected, toggle, disabled, save, warning, reload } = useInterests()

  return (
    <div className="panel column">
      <h2 className="subheading">What’s your thing?</h2>
      <p className="hint">Pick a few favorites. They’ll appear first when you explore.</p>
      <div className="row wrap">
        {categories.map(name => (
          <button key={name} className="chip" aria-pressed={selected.includes(name)} onClick={() => toggle(name)}>
            <CategoryIcon name={name} />{name}
          </button>
        ))}
      </div>
      <ReloadSettings warning={warning} reload={reload} />
      <button className="btn secondary" disabled={disabled} onClick={save}>Save interests</button>
    </div>
  )
}

export function MyProfile() {
  const { session: { me, profiles } } = useEventplace()
  return (
    <div className="column page-body gap-large">
      <h1>Your profile</h1>
      <div className="profile-grid">
        <div className="column">
          <ProfileEditor />
          <Interests />
        </div>
        <div className="column">
          <section className="panel column">
            <h2 className="subheading line"><Flower size={27} />Explore the demo</h2>
            <p className="hint">Try a different guest to respond to a private invitation. Use fictional details only.</p>
            {demoVisitors.map(id => (
              <button key={id} className="choice row" onClick={() => switchProfile('visitor', id, '/plans')}>
                <Avatar profile={profiles[id]} size="tiny" /><span className="grow">{profiles[id].name}</span>
                {me.id === id && <Check size={17} />}
              </button>
            ))}
            <Link className="choice row" href="/studio"><Store size={20} />Host studio <ArrowUpRight size={17} /></Link>
            <Link className="choice row" href="/admin"><ShieldCheck size={20} />Safety review <ArrowUpRight size={17} /></Link>
          </section>
          <section className="panel column">
            <h2 className="subheading line"><UserRound size={19} />Blocked profiles</h2>
            {!me.blocked.length && <p className="hint">No profiles blocked.</p>}
            {me.blocked.map(id => <div key={id} className="spread">{profiles[id].name}<BlockButton profile={profiles[id]} named /></div>)}
          </section>
        </div>
      </div>
    </div>
  )
}

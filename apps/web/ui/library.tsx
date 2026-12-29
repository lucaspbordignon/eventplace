'use client'

import Link from 'next/link'
import { useSearchParams } from 'next/navigation'
import { ArrowRight, Bell, CheckCheck, ChevronRight, Plus } from 'lucide-react'

import {
  collection, emptyLibrary, followedHosts, planKeys, planTab, planTabs, type Library, type Listing
} from '@eventplace/core'
import { useEventplace, useInbox, type InboxItem } from '@eventplace/core/client'

import { CardGrid } from '@/ui/cards'
import { Empty, HostLinks } from '@/ui/common'
import { FollowedAnnouncements } from '@/ui/fans'
import { Report } from '@/ui/social'

function LibraryCards({ tab, events }: { tab: Library; events: Listing[] }) {
  if (events.length) return <CardGrid events={events} heading="h2" manage={tab === 'hosting'} />
  const [title, message] = emptyLibrary[tab]
  return (
    <Empty title={title} text={message}>
      {tab === 'hosting' ? <Link href="/create" className="btn">Create event</Link> : (
        <Link href="/" className="btn">Discover events <ArrowRight size={17} /></Link>
      )}
    </Empty>
  )
}

export function Plans() {
  const { session } = useEventplace()
  const tab = planTab(useSearchParams().get('tab') || '')
  const select = (key: keyof typeof planTabs) => window.history.replaceState(null, '', `/plans?tab=${key}`)
  return (
    <div className="page-body column gap-large">
      <div className="spread wrap">
        <h1>My plans</h1>
        <Link className="btn secondary compact" href="/create"><Plus size={18} />New event</Link>
      </div>
      <div className="categories">
        {planKeys.map(key => (
          <button key={key} className="chip" aria-pressed={tab === key} onClick={() => select(key)}>{planTabs[key]}</button>
        ))}
      </div>
      {tab === 'following' && <><HostLinks hosts={followedHosts(session)} /><FollowedAnnouncements /></>}
      <LibraryCards tab={tab} events={collection(session, tab)} />
    </div>
  )
}

export function Saved() {
  const { session } = useEventplace()
  return (
    <div className="page-body column gap-large">
      <div className="stack"><h1>Saved</h1><p className="muted">Ideas for later, just for you.</p></div>
      <LibraryCards tab="saved" events={collection(session, 'saved')} />
    </div>
  )
}

function Message({ item }: { item: InboxItem }) {
  const { pending } = useEventplace()
  const content = (
    <div className={`panel row notice ${item.read ? '' : 'unread'}`}>
      <Bell size={22} />
      <div className="grow stack">
        {item.subject && <span className="caption">{item.subject}</span>}
        <strong>{item.title}</strong>
        <span className="hint">{item.date}</span>
        {(item.reportEventId || item.readLabel) && (
          <div className="row wrap">
            {item.reportEventId && <Report eventId={item.reportEventId} />}
            {item.readLabel && (
              <button className="link-btn" aria-label={item.readLabel} disabled={pending} onClick={item.markRead}>Mark as read</button>
            )}
          </div>
        )}
      </div>
      {item.href && <ChevronRight size={20} />}
    </div>
  )

  if (!item.href) return content
  return <Link href={item.href} onNavigate={item.markRead}>{content}</Link>
}

export function Inbox() {
  const { items, unread, pending, markAll } = useInbox()

  return (
    <div className="page-body column gap-large narrow">
      <div className="spread">
        <h1>Inbox</h1>
        {unread && <button disabled={pending} className="link-btn" onClick={markAll}><CheckCheck size={17} />Mark all read</button>}
      </div>
      {!items.length && <Empty title="All caught up" text="Invitations and event updates will land here." />}
      <div className="column">
        {items.map(item => <Message item={item} key={item.id} />)}
      </div>
    </div>
  )
}

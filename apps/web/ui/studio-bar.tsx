'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { ArrowUpRight, Bell, CalendarDays, Check, ChevronDown, Store } from 'lucide-react'

import { companies, hasEnded, type Listing } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Logo } from '@/ui/brand'
import { switchProfile } from '@/ui/client'
import { Avatar, Sheet } from '@/ui/common'

export const studioTabs = ['Upcoming', 'Drafts', 'Past', 'Cancelled'] as const
export type StudioTab = typeof studioTabs[number]

export function studioTab(event: Listing, now: string): StudioTab {
  if (event.state === 'draft') return 'Drafts'
  if (event.state === 'cancelled') return 'Cancelled'

  return hasEnded(event, now) ? 'Past' : 'Upcoming'
}

export const studioPath = (tab: StudioTab) => tab === 'Upcoming' ? '/studio' : `/studio?tab=${tab.toLowerCase()}`

function ClubSwitch() {
  const { session } = useEventplace()
  const [open, setOpen] = useState(false)

  return (
    <>
      <button className="club-switch line" aria-label={`${session.me.name}, switch organizer`} aria-expanded={open} onClick={() => setOpen(true)}>
        <Avatar profile={session.me} size="tiny" />
        <strong className="ellipsis">{session.me.name}</strong><ChevronDown size={16} />
      </button>
      {open && (
        <Sheet title="Switch organizer" close={() => setOpen(false)}>
          <p className="hint">Each demo organizer manages its own events and guest lists.</p>
          <div className="choices">
            {companies(session).map(profile => (
              <button className="choice row" key={profile.id} onClick={() => switchProfile('studio', profile.id, '/studio')}>
                <Avatar profile={profile} />
                <span className="grow">{profile.name}</span>
                {profile.id === session.me.id && <Check size={18} />}
              </button>
            ))}
          </div>
        </Sheet>
      )}
    </>
  )
}

export function StudioBar() {
  const path = usePathname()
  const { session } = useEventplace()
  const unread = session.notices.filter(notice => !notice.read).length
  const tabs = [
    { href: '/studio', name: 'Events', icon: CalendarDays },
    { href: '/studio/profile', name: 'Company page', icon: Store },
    { href: '/studio/inbox', name: 'Inbox', icon: Bell }
  ]
  const current = tabs.find(tab => tab.href === path) || tabs[0]

  return (
    <header className="studio-header">
      <div className="page studio-nav">
        <div className="row"><Logo /><span className="badge butter">Host studio</span></div>
        <nav className="row" aria-label="Organizer">
          {tabs.map(({ href, name, icon: Icon }) => (
            <Link href={href} key={name} className="line" aria-current={href === current.href ? 'page' : undefined}>
              <Icon size={17} />{name}
              {name === 'Inbox' && unread > 0 && <span className="badge butter">{unread}</span>}
            </Link>
          ))}
        </nav>
        <div className="row">
          <Link className="line caption discover-link" href="/">Discover <ArrowUpRight size={16} /></Link>
          <ClubSwitch />
        </div>
      </div>
    </header>
  )
}

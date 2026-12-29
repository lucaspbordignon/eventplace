'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import {
  ArrowUpRight, Bell, CalendarDays, Check, ChevronRight, Compass, Heart,
  Plus, ShieldCheck, Store, UserRound
} from 'lucide-react'

import { demoVisitors } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Logo } from '@/ui/brand'
import { switchProfile } from '@/ui/client'
import { Avatar, Sheet } from '@/ui/common'

const destinations = [
  { label: 'Discover', href: '/', icon: Compass },
  { label: 'My plans', href: '/plans', icon: CalendarDays },
  { label: 'Create event', href: '/create', icon: Plus, mobile: true },
  { label: 'Saved', href: '/saved', icon: Heart },
  { label: 'Profile', href: '/profile', icon: UserRound, mobile: true }
]

function AccountMenu({ close }: { close: () => void }) {
  const { session: { me, profiles } } = useEventplace()
  return (
    <Sheet title="Your account" close={close}>
      <div className="choices">
        <Link className="choice spread" onClick={close} href="/profile">
          <span className="row"><UserRound /> Profile & interests</span><ChevronRight size={18} />
        </Link>
        <Link className="choice spread" onClick={close} href="/studio">
          <span className="row"><Store /> Host studio</span><ArrowUpRight size={18} />
        </Link>
        <Link className="choice spread" onClick={close} href="/admin">
          <span className="row"><ShieldCheck /> Safety review</span><ArrowUpRight size={18} />
        </Link>
      </div>
      <div className="stack">
        <p className="eyebrow muted">Switch demo guest</p>
        <div className="choices">
          {demoVisitors.map(id => (
            <button key={id} className="choice row" onClick={() => switchProfile('visitor', id, '/')}>
              <Avatar profile={profiles[id]} />
              <span className="grow">{profiles[id].name}</span>{me.id === id && <Check size={18} />}
            </button>
          ))}
        </div>
      </div>
    </Sheet>
  )
}

function GuestLinks() {
  const path = usePathname()
  return (
    <nav className="guest-nav" aria-label="Main">
      {destinations.map(({ label, href, icon: Icon, mobile }) => (
        <Link key={href} href={href} aria-label={label} aria-current={path === href ? 'page' : undefined}
          className={`${mobile ? 'on-phone' : ''} ${href === '/create' ? 'new-tab' : ''}`}>
          <Icon size={22} /><span>{label}</span>
        </Link>
      ))}
    </nav>
  )
}

export function Navigation() {
  const { session } = useEventplace()
  const [menu, setMenu] = useState(false)
  const unread = session.notices.some(item => !item.read)

  return (
    <header className="page topbar">
      <Logo />
      <GuestLinks />
      <div className="row topbar-actions">
        <Link className="studio-link line" href="/studio">Host studio <ArrowUpRight size={16} /></Link>
        <Link className="btn compact create-link" href="/create"><Plus size={18} />Create event</Link>
        <Link className="icon-btn secondary bell" href="/inbox" aria-label={unread ? 'Inbox, unread updates' : 'Inbox'}>
          <Bell size={20} />{unread && <span />}
        </Link>
        <button className="user-menu" aria-label="Account menu" aria-expanded={menu} onClick={() => setMenu(true)}>
          <Avatar profile={session.me} />
        </button>
      </div>
      {menu && <AccountMenu close={() => setMenu(false)} />}
    </header>
  )
}

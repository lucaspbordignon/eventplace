'use client'

import Link from 'next/link'
import { ArrowUpRight, ChevronRight, UsersRound } from 'lucide-react'

import { profilePath, type Listing } from '@eventplace/core'
import { useGoingList } from '@eventplace/core/client'

import { Avatar, Sheet, Switch } from '@/ui/common'

function SharedNames({ people, me, close }: ReturnType<typeof useGoingList>) {
  return (
    <Sheet title="Who’s going" close={close} showError={false}>
      <p className="hint">Only confirmed guests who choose to share appear here.</p>
      {!people.length && <p role="status">No names shared yet.</p>}
      <div className="choices">
        {people.map(person => (
          <Link key={person.id} className="row choice" href={profilePath(person.id)} onClick={close}>
            <Avatar profile={person} /><span className="grow">{person.name}</span>
            {person.id === me.id && <span className="badge mint">You</span>}
            <ArrowUpRight size={18} />
          </Link>
        ))}
      </div>
    </Sheet>
  )
}

export function GoingList({ event }: { event: Listing }) {
  const list = useGoingList(event)
  const { people, summary, open, show, toggle } = list

  return (
    <div className="going-list">
      <button type="button" className="going-preview row wide" onClick={show} aria-haspopup="dialog">
        <span className="grow"><strong>Who’s going</strong><span className="hint">{summary}</span></span>
        <span className="going-faces">
          {!people.length && <UsersRound size={22} />}
          {people.slice(0, 3).map(person => <Avatar key={person.id} profile={person} size="tiny" />)}
        </span>
        <ChevronRight size={18} />
      </button>
      {toggle && (
        <Switch checked={toggle.checked} onChange={toggle.change} disabled={toggle.disabled} hint={toggle.hint}>
          Show me as going
        </Switch>
      )}
      {open && <SharedNames {...list} />}
    </div>
  )
}

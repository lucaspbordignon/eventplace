'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowUpRight, Check, Megaphone, MessageCircleQuestion } from 'lucide-react'

import { displayDate, followedAnnouncements, profilePath, type Announcement, type FanQuestion, type Profile } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Avatar, Confirm, Sheet } from '@/ui/common'
import { Report } from '@/ui/social'

function WriteAnnouncement({ note, close }: { note?: Announcement; close: () => void }) {
  const { pending, submit, session } = useEventplace()
  const [body, write] = useState(note?.body || '')
  const changed = session.announcements[session.me.id]?.id !== note?.id
  async function publish() {
    if (await submit({ type: 'publishAnnouncement', body, previousId: note?.id })) close()
  }

  return (
    <Sheet title={note ? 'Edit announcement' : 'New announcement'} close={close}>
      <p>Anyone can read this on your company page for seven days. Followers also see it in My plans.</p>
      <label className="field">Announcement
        <textarea maxLength={280} placeholder="What’s new at your club?" value={body} onChange={e => write(e.target.value)} />
        <span className="hint">{body.length} / 280 · Keep private details out.</span>
      </label>
      {changed && <p role="alert" className="sheet-error">This announcement changed. Copy your text and reopen the editor.</p>}
      <button className="btn sunny" disabled={pending || changed || !body.trim() || body.trim() === note?.body} onClick={publish}>
        {note ? 'Publish changes' : 'Publish announcement'}
      </button>
    </Sheet>
  )
}

type AnnouncementDialog = { action: 'write'; note?: Announcement } | { action: 'remove'; note: Announcement }

export function CompanyAnnouncements() {
  const { session, submit } = useEventplace()
  const [dialog, show] = useState<AnnouncementDialog>()
  const note = session.announcements[session.me.id]
  const close = () => show(undefined)
  async function remove(announcementId: string) {
    if (await submit({ type: 'removeAnnouncement', announcementId })) close()
  }

  return (
    <section className="column panel">
      <h2 className="subheading line"><Megaphone size={20} />Public announcement</h2>
      {note ? (
        <div className="stack">
          <p className="prose">{note.body}</p>
          <p className="hint">Visible until {displayDate(note.expires)} · Lisbon time</p>
        </div>
      ) : <p className="hint">Share news on your page and in followers’ plans for seven days. Use an event update to reach confirmed guests.</p>}
      <div className="row wrap">
        <button className="btn sunny compact" onClick={() => show({ action: 'write', note })}>
          {note ? 'Edit announcement' : 'Write announcement'}
        </button>
        {note && <button className="link-btn danger-text" onClick={() => show({ action: 'remove', note })}>Remove announcement</button>}
      </div>
      {dialog?.action === 'write' && <WriteAnnouncement note={dialog.note} close={close} />}
      {dialog?.action === 'remove' && (
        <Confirm title="Remove announcement?" label="Remove announcement" close={close} destructive confirm={() => remove(dialog.note.id)}
          warning={dialog.note.id !== note?.id ? 'This announcement changed or expired. Go back to check your page.' : ''}>
          <p className="prose">{dialog.note.body}</p>
          <p className="hint">It will disappear from your page and followers’ plans.</p>
        </Confirm>
      )}
    </section>
  )
}

function AnnouncementCard({ host, note, showHost }: { host: Profile; note: Announcement; showHost?: boolean }) {
  return (
    <section className="column panel announcement">
      {showHost ? (
        <Link className="line" href={profilePath(host.id)}>
          <Avatar profile={host} size="tiny" /><h2 className="subheading">{host.name}</h2><ArrowUpRight size={16} />
        </Link>
      ) : <h2 className="line eyebrow"><Megaphone size={18} />Announcement</h2>}
      <p className="prose">{note.body}</p>
      <div className="spread wrap caption">
        <span>{displayDate(note.at)}</span>
        <Report kind="announcement" profileId={host.id} postId={note.id} />
      </div>
    </section>
  )
}

export function FollowedAnnouncements() {
  const { session } = useEventplace()
  const items = followedAnnouncements(session)
  if (!items.length) return null

  return (
    <div className="fan-posts">
      {items.map(({ host, note }) => <AnnouncementCard host={host} note={note} key={host.id} showHost />)}
    </div>
  )
}

export function CompanyPosts({ host }: { host: Profile }) {
  const { session } = useEventplace()
  const note = session.announcements[host.id]
  if (!note && !session.questions[host.id]) return null

  return (
    <div className="fan-posts">
      {note && <AnnouncementCard host={host} note={note} />}
      <FanPoll host={host.id} />
    </div>
  )
}

function PollChoices({ question, host }: { question: FanQuestion; host: string }) {
  const { session, submit, pending } = useEventplace()
  const following = session.me.following.includes(host)
  const label = following ? 'Vote or tap your choice again to undo. Only totals are shown.' : 'Follow this host to vote.'
  const cast = (index: 0 | 1) => submit({
    type: 'vote', questionId: question.id, profileId: host, choice: index === question.choice ? 'clear' : index
  })

  return (
    <div className="column">
      <div className="row wrap">
        {([0, 1] as const).map(index => (
          <button key={index} className="chip poll-option" disabled={!following || pending}
            aria-pressed={question.choice === index} onClick={() => cast(index)}>
            {question.choice === index && <Check size={16} />}
            {question.options[index]} · {question.counts[index]}
          </button>
        ))}
      </div>
      {session.me.kind === 'person' && <p className="hint">{label}</p>}
    </div>
  )
}

function ClosePoll({ question }: { question: FanQuestion }) {
  const { submit } = useEventplace()
  const [open, setOpen] = useState(false)
  return (
    <div>
      <button className="link-btn" onClick={() => setOpen(true)}>Close question</button>
      {open && (
        <Confirm title="Close this question?" label="Close question" close={() => setOpen(false)}
          confirm={() => submit({ type: 'closeQuestion', questionId: question.id })} destructive>
          This removes the question and its votes from your profile.
        </Confirm>
      )}
    </div>
  )
}

function FanPoll({ host }: { host: string }) {
  const { session } = useEventplace()
  const question = session.questions[host]
  if (!question) return null

  return (
    <section className="column panel">
      <div className="line eyebrow muted"><MessageCircleQuestion size={18} />Fan vote</div>
      <h2 className="subheading">{question.question}</h2>
      <PollChoices question={question} host={host} />
      {host === session.me.id ? <ClosePoll key={question.id} question={question} /> : (
        <div className="muted"><Report kind="question" profileId={host} postId={question.id} /></div>
      )}
    </section>
  )
}

export function AskFans() {
  const { session } = useEventplace()
  if (session.questions[session.me.id]) return <FanPoll host={session.me.id} />

  return <WritePoll />
}

function WritePoll() {
  const { submit, pending } = useEventplace()
  const [question, ask] = useState('')
  const [first, optionA] = useState('')
  const [second, optionB] = useState('')

  return (
    <form className="column panel" onSubmit={e => {
      e.preventDefault()
      submit({ type: 'ask', question, options: [first, second] })
    }}>
      <h2 className="subheading">Ask your fans</h2>
      <p className="hint">Post a question on your public page. Followers can choose one answer. Everyone sees the totals.</p>
      <label className="field">Question
        <input required value={question} maxLength={140} placeholder="What should we play next?" onChange={e => ask(e.target.value)} />
      </label>
      <label className="field">First option<input required maxLength={50} value={first} onChange={e => optionA(e.target.value)} /></label>
      <label className="field">Second option<input required maxLength={50} value={second} onChange={e => optionB(e.target.value)} /></label>
      <button className="btn sunny" disabled={pending}>Post question</button>
    </form>
  )
}

'use client'

import { useState } from 'react'
import Link from 'next/link'
import { LockKeyhole, Megaphone, MessageCircle, Send } from 'lucide-react'

import { discussionPosts, displayDate, hasEnded, profilePath, type Listing, type Post } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Avatar, Confirm } from '@/ui/common'
import { Report } from '@/ui/social'

export function PostComposer({ event, kind }: { event: Listing; kind: Post['kind'] }) {
  const { submit, pending } = useEventplace()
  const [body, setBody] = useState('')
  const update = kind === 'update'
  const label = update ? 'Host update' : 'Comment'

  async function send() {
    if (await submit({ type: 'post', eventId: event.id, body, kind })) setBody('')
  }

  return (
    <div className="column">
      <textarea aria-label={label} maxLength={600} value={body} onChange={e => setBody(e.target.value)}
        placeholder={update ? 'What do your guests need to know?' : 'Ask a question or introduce yourself…'} className="text-control" />
      <div className="spread composer-info">
        <p className="hint">{update ? 'Confirmed guests see your update here and get an inbox alert.' : 'Current and future confirmed guests can see your name and message.'}</p>
        <button disabled={!body.trim() || pending} className="btn compact" onClick={send}>
          <Send size={16} />{update ? 'Send update' : 'Post'}
        </button>
      </div>
    </div>
  )
}

function Message({ event, post }: { event: Listing; post: Post }) {
  const { session: { me, profiles }, submit } = useEventplace()
  const [confirming, setConfirming] = useState(false)
  const owner = post.author === me.id
  const canDelete = owner || event.hostId === me.id
  const author = profiles[post.author]
  const remove = () => submit({ type: 'removePost', eventId: event.id, postId: post.id })

  return (
    <div className={`thread-message ${post.kind}`}>
      <div className="row wrap">
        <Link className="line" href={profilePath(author.id)}><Avatar profile={author} size="tiny" /><strong>{author.name}</strong></Link>
        {post.kind === 'update' && <span className="badge butter"><Megaphone size={14} />Host update</span>}
        <span className="caption muted">{displayDate(post.at)}</span>
      </div>
      <p className="prose">{post.body}</p>
      <div className="line muted">
        {!owner && <Report eventId={event.id} postId={post.id} />}
        {canDelete && <button className="link-btn" onClick={() => setConfirming(true)}>Remove</button>}
      </div>
      {confirming && (
        <Confirm title="Remove this post?" label="Remove post" close={() => setConfirming(false)} confirm={remove} destructive>
          It will disappear from the event discussion.
        </Confirm>
      )}
    </div>
  )
}

export function Discussion({ event }: { event: Listing }) {
  const { session, submit } = useEventplace()
  const closed = hasEnded(event, session.now)
  const host = session.me.id === event.hostId
  const paused = event.locked || closed
  if (!event.canReadThread) return null

  return (
    <section className="column discussion">
      <div className="spread wrap">
        <h2 className="subheading line"><MessageCircle size={22} />Event discussion</h2>
        {host && !closed && (
          <button className="link-btn" onClick={() => submit({ type: 'lock', eventId: event.id, active: !event.locked })}>
            {event.locked ? 'Reopen replies' : 'Pause replies'}
          </button>
        )}
      </div>
      {discussionPosts(event).map(post => <Message key={post.id} event={event} post={post} />)}
      {paused ? (
        <p className="line hint"><LockKeyhole size={16} />Replies are closed.</p>
      ) : <PostComposer event={event} kind="comment" />}
    </section>
  )
}

import { useState } from 'react'
import { Keyboard, Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { MessageCircle, Send } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import { discussionPosts, displayDate, hasEnded, profilePath, reportReasons, type Listing, type Post, type ReportTarget } from '@eventplace/core'
import { useEventplace, useReport, useReportButton, type ReportFormProps } from '@eventplace/core/client'

import { Avatar } from '@/ui/brand'
import { Badge, Button, Choice, Field, TextAction } from '@/ui/controls'
import { Confirm, Sheet } from '@/ui/frame'
import { ui } from '@/ui/theme'

interface EventProps { event: Listing }

export function ReportForm(props: ReportFormProps) {
  const { reason, setReason, details, setDetails, send, disabled, warning, retry } = useReport(props)

  return (
    <Sheet title="Tell us what happened" close={props.close}>
      <Text style={ui.hint}>
        This goes to the Eventplace review team. For immediate danger, contact venue staff or local emergency services.
        This inbox isn’t monitored continuously.
      </Text>
      <View>
        {reportReasons.map(item => (
          <Choice label={item} selected={reason === item} key={item} onPress={() => setReason(item)} />
        ))}
      </View>
      <Field multiline maxLength={500} label="Details (optional)" placeholder="Keep private information out." value={details} onChangeText={setDetails} />
      {Boolean(warning) && <Text accessibilityRole="alert" style={[ui.hint, ui.danger]}>{warning}</Text>}
      {retry && <Button label="Reconnect" tone="outline" onPress={retry} />}
      <Button label="Send report" onPress={send} disabled={disabled} />
    </Sheet>
  )
}

export function Report(target: ReportTarget) {
  const { label, start } = useReportButton(target)
  return <TextAction label={label} onPress={start} />
}

function Message({ event, post }: EventProps & { post: Post }) {
  const { session, submit } = useEventplace()
  const [confirm, set] = useState(false)
  const person = session.profiles[post.author]
  const own = post.author === session.me.id
  const removable = own || session.me.id === event.hostId
  const remove = () => submit({ type: 'removePost', eventId: event.id, postId: post.id })

  return (
    <View style={[ui.soft, post.kind === 'update' && styles.update]}>
      {post.kind === 'update' && <Badge label="Host update" />}
      <Pressable style={ui.line} accessibilityRole="button" accessibilityLabel={person.name} onPress={() => router.push(profilePath(person.id))}>
        <Avatar profile={person} size="small" /><Text style={[ui.label, ui.flex]}>{person.name}</Text>
      </Pressable>
      <Text style={ui.body}>{post.body}</Text>
      <View style={ui.wrap}>
        <Text style={[ui.hint, ui.grow]}>{displayDate(post.at)}</Text>
        {!own && <Report eventId={event.id} postId={post.id} />}
        {removable && <TextAction label="Remove" onPress={() => set(true)} />}
      </View>
      {confirm && (
        <Confirm title="Remove this post?" label="Remove post" close={() => set(false)} confirm={remove}>
          It will disappear from the event discussion.
        </Confirm>
      )}
    </View>
  )
}

export function Composer({ event, update = false }: EventProps & { update?: boolean }) {
  const { pending, submit } = useEventplace()
  const [body, set] = useState('')
  const kind = update ? 'update' : 'comment'
  async function send() {
    if (!await submit({ type: 'post', eventId: event.id, body, kind })) return

    Keyboard.dismiss()
    set('')
  }
  return (
    <View style={ui.column}>
      <Field label={update ? 'Host update' : 'Comment'} multiline maxLength={600} value={body} onChangeText={set}
        placeholder={update ? 'What should your guests know?' : 'Ask a question or introduce yourself…'} />
      <Text style={ui.hint}>
        {update ? 'Confirmed guests can read this here. Guests also get an inbox alert.' : 'Current and future confirmed guests can see your name and message.'}
      </Text>
      <Button label={update ? 'Send update' : 'Post'} onPress={send} icon={Send} disabled={!body.trim() || pending} />
    </View>
  )
}

export function Discussion({ event }: EventProps) {
  const { session, submit } = useEventplace()
  const ended = hasEnded(event, session.now)
  const host = session.me.id === event.hostId
  if (event.interactionPaused) return null
  if (!event.canReadThread) return <Text style={ui.hint}>The discussion is for confirmed guests.</Text>
  const paused = event.locked || ended

  return (
    <View style={ui.column}>
      <View style={ui.line}>
        <MessageCircle color={c.ink} size={21} />
        <Text style={ui.h3}>Event discussion</Text>
      </View>
      {host && !ended && (
        <TextAction label={event.locked ? 'Reopen replies' : 'Pause replies'}
          onPress={() => submit({ type: 'lock', eventId: event.id, active: !event.locked })} />
      )}
      {discussionPosts(event).map(post => <Message event={event} post={post} key={post.id} />)}
      {paused ? <Text style={ui.hint}>Replies are closed.</Text> : <Composer event={event} />}
    </View>
  )
}

const styles = StyleSheet.create({ update: { backgroundColor: '#fff9df' } })

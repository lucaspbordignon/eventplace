import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { ArrowUpRight, Check, Megaphone, MessageCircleQuestion } from 'lucide-react-native'

import { colors } from '@eventplace/brand'
import { displayDate, followedAnnouncements, profilePath, type Announcement, type Profile } from '@eventplace/core'
import { useBlock, useEventplace } from '@eventplace/core/client'

import { Avatar } from '@/ui/brand'
import { Button, Chip, Rail, TextAction } from '@/ui/controls'
import { Report } from '@/ui/discussion'
import { Confirm } from '@/ui/frame'
import { ui } from '@/ui/theme'

interface Props { host: Profile }

export function HostLinks({ hosts }: { hosts: Profile[] }) {
  if (!hosts.length) return null

  return (
    <Rail>
      <Text style={[ui.label, ui.muted]}>Hosts</Text>
      {hosts.map(host => (
        <Chip label={host.name} key={host.id} onPress={() => router.push(profilePath(host.id))}>
          <Avatar profile={host} size="small" />
        </Chip>
      ))}
    </Rail>
  )
}

export function Follow({ host }: Props) {
  const { session: { me }, submit, pending } = useEventplace()
  if (host.id === me.id || host.interactionPaused) return null
  const following = me.following.includes(host.id)

  return (
    <Button label={following ? 'Following' : 'Follow'} small tone={following ? 'outline' : 'dark'} selected={following}
      icon={following ? Check : undefined} disabled={pending}
      onPress={() => submit({ type: 'follow', active: !following, profileId: host.id })} />
  )
}

export function HostRow({ host }: Props) {
  return (
    <View style={ui.row}>
      <Pressable accessibilityRole="button" style={[ui.row, ui.grow]} onPress={() => router.push(profilePath(host.id))}>
        <Avatar profile={host} />
        <View style={ui.grow}>
          <Text style={ui.hint}>Hosted by</Text>
          <View style={ui.line}>
            <Text style={[ui.label, ui.flex]}>{host.name}</Text>
            <ArrowUpRight color={colors.ink} size={16} />
          </View>
        </View>
      </Pressable>
      <Follow host={host} />
    </View>
  )
}

export function Block({ host, named }: Props & { named?: boolean }) {
  const { label, pending, show, dialog, notice } = useBlock(host)

  return (
    <>
      <TextAction label={label} accessibilityLabel={named ? `${label} ${host.name}` : undefined} onPress={show} disabled={pending} />
      {dialog && <Confirm {...dialog}>{notice}</Confirm>}
    </>
  )
}

function AnnouncementCard({ host, note, showHost }: Props & { note: Announcement; showHost?: boolean }) {
  return (
    <View style={styles.announcement}>
      {showHost ? (
        <Pressable style={ui.line} accessibilityRole="button" onPress={() => router.push(profilePath(host.id))}>
          <Avatar profile={host} size="small" />
          <Text style={[ui.h4, ui.flex]}>{host.name}</Text>
          <ArrowUpRight size={16} color={colors.ink} />
        </Pressable>
      ) : (
        <View style={ui.line}>
          <Megaphone size={18} color={colors.ink} />
          <Text style={[ui.overline, styles.label]}>Announcement</Text>
        </View>
      )}
      <Text style={ui.text}>{note.body}</Text>
      <View style={styles.footer}>
        <Text style={[ui.hint, styles.label]}>{displayDate(note.at)}</Text>
        <Report kind="announcement" profileId={host.id} postId={note.id} />
      </View>
    </View>
  )
}

export function FollowedAnnouncements() {
  const { session } = useEventplace()
  return followedAnnouncements(session).map(({ host, note }) => (
    <AnnouncementCard host={host} note={note} key={host.id} showHost />
  ))
}

export function CompanyPosts({ host }: Props) {
  const { session } = useEventplace()
  const note = session.announcements[host.id]
  return (
    <>
      {note && <AnnouncementCard host={host} note={note} />}
      <Poll host={host} />
    </>
  )
}

function Poll({ host }: Props) {
  const { session, submit, pending } = useEventplace()
  const question = session.questions[host.id]
  if (!question) return null
  const following = session.me.following.includes(host.id)
  function cast(index: 0 | 1) {
    if (!following || pending) return
    submit({ type: 'vote', profileId: host.id, questionId: question.id, choice: index === question.choice ? 'clear' : index })
  }
  return (
    <View style={ui.card}>
      <View style={ui.line}><MessageCircleQuestion size={18} color={colors.slate} /><Text style={ui.overline}>Fan vote</Text></View>
      <Text style={ui.h3}>{question.question}</Text>
      <View style={ui.wrap}>
        {([0, 1] as const).map(index => (
          <Chip key={index} label={`${question.options[index]} · ${question.counts[index]}`} selected={index === question.choice}
            disabled={!following || pending} onPress={() => cast(index)} />
        ))}
      </View>
      <Text style={ui.hint}>{following ? 'Pick one or tap again to undo. Only totals are shown.' : 'Follow this host to vote.'}</Text>
      <View style={ui.line}><Report kind="question" profileId={host.id} postId={question.id} /></View>
    </View>
  )
}

const styles = StyleSheet.create({
  announcement: { ...ui.soft, backgroundColor: colors.blush },
  label: { color: colors.ink },
  footer: { ...ui.wrap, justifyContent: 'space-between', rowGap: 0 }
})

import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'
import { Heart, MapPin } from 'lucide-react-native'

import { colors as c, fonts } from '@eventplace/brand'
import { canSave, clock, displayDay, eventPath, hasEnded, priceLabel, statusText, type Listing } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Photo } from '@/ui/brand'
import { Badge, IconButton } from '@/ui/controls'
import { ui } from '@/ui/theme'

export const openEvent = (event: Listing) => router.push(eventPath(event.id))

export function Save({ event, glass = false }: { event: Listing; glass?: boolean }) {
  const { session, pending, submit } = useEventplace()
  if (!canSave(event, session)) return null
  const active = session.me.saved.includes(event.id)
  const color = glass ? c.white : c.ink

  async function toggle() {
    const result = await submit({ type: 'save', eventId: event.id, active: !active })
    if (result) Haptics.selectionAsync().catch(() => {})
  }

  return (
    <IconButton label={`${active ? 'Unsave' : 'Save'} ${event.title}`} selected={active} onPress={toggle}
      glass={glass && !active} disabled={pending}>
      <Heart color={active ? c.rust : color} fill={active ? c.rust : 'none'} size={20} />
    </IconButton>
  )
}

function EventBadges({ event }: { event: Listing }) {
  const { session } = useEventplace()
  if (event.state === 'cancelled') return <Badge label="Cancelled" />
  if (event.state === 'draft') return <Badge label="Draft" />
  if (hasEnded(event, session.now)) return <Badge label={event.checkedIn ? 'Checked in' : 'Ended'} />
  const status = statusText[event.status] || (event.full ? 'Waitlist' : '')
  return (
    <View style={ui.line}>
      {Boolean(status) && <Badge good={event.status === 'going'} label={status} />}
      {event.privacy === 'private' && <Badge label="Invite only" />}
    </View>
  )
}

function DateStamp({ date }: { date: string }) {
  return (
    <View style={styles.stamp}>
      <Text style={styles.month}>{displayDay(date, 'month')}</Text>
      <Text style={styles.day}>{displayDay(date, 'number')}</Text>
    </View>
  )
}

export function EventCard({ event, manage }: { event: Listing; manage?: boolean }) {
  const open = () => manage ? router.push(`/manage/${event.id}`) : openEvent(event)
  return (
    <View>
      <Pressable accessibilityRole="button" onPress={open}
        style={({ pressed }) => [styles.card, pressed && ui.pressed]}>
        <View>
          <Photo name={event.cover} small />
          <DateStamp date={event.start} />
          <View style={styles.status}><EventBadges event={event} /></View>
        </View>
        <View style={ui.stack}>
          <View style={ui.spread}>
            <Text style={[ui.h3, ui.grow]}>{event.title}</Text>
            <Text style={ui.bold}>{priceLabel(event.price)}</Text>
          </View>
          <View style={ui.line}>
            <MapPin size={15} color={c.slate} />
            <Text numberOfLines={1} style={[ui.hint, ui.flex]}>{event.venue || event.city}</Text>
            <Text style={ui.hint}>· {clock(event.start)}</Text>
          </View>
        </View>
      </Pressable>
      <View style={styles.save}><Save event={event} /></View>
    </View>
  )
}

export function EventList({ events, manage = false }: { events: Listing[]; manage?: boolean }) {
  return (
    <View style={ui.section}>
      {events.map(event => <EventCard key={event.id} event={event} manage={manage} />)}
    </View>
  )
}

const styles = StyleSheet.create({
  card: { gap: 13 },
  stamp: {
    position: 'absolute', top: 13, left: 13, backgroundColor: c.white, borderRadius: 13, width: 50,
    minHeight: 56, justifyContent: 'center', alignItems: 'center'
  },
  day: { ...ui.h3, lineHeight: 25 },
  month: { fontFamily: fonts.bold, color: c.rust, fontSize: 11, lineHeight: 14, textTransform: 'uppercase', letterSpacing: .7 },
  save: { position: 'absolute', top: 13, right: 13 },
  status: { position: 'absolute', left: 13, bottom: 13 }
})

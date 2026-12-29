import { useState } from 'react'
import { StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Check, Copy, Pencil, UserPlus } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import {
  availableInvites, displayDate, eventPath, guestCommand, guestLabel, invitationHint,
  management, rosterCounts, type Guest, type Listing
} from '@eventplace/core'
import { useEndEvent, useEventplace, useGuestActions, useRoster } from '@eventplace/core/client'

import { Avatar, Photo } from '@/ui/brand'
import { Badge, Button, Choice, Field, TextAction } from '@/ui/controls'
import { Composer, Discussion } from '@/ui/discussion'
import { Confirm, Page, Sheet, Toolbar, Unavailable } from '@/ui/frame'
import { ListSettingsButton } from '@/ui/guest-list'
import { PublicEventLink, ShareLink } from '@/ui/sharing'
import { ui } from '@/ui/theme'

interface Props { event: Listing }
interface GuestProps extends Props { guest: Guest }

function InviteGuests({ event }: Props) {
  const { session, submit } = useEventplace()
  const [open, set] = useState(false)
  const profiles = availableInvites(session, event)
  async function invite(personId: string) {
    if (await submit(guestCommand(event, personId, 'invite'))) set(false)
  }
  return (
    <>
      <Button small tone="outline" icon={UserPlus} label={event.state === 'draft' ? 'Add guests' : 'Invite'} onPress={() => set(true)} />
      {open && (
        <Sheet title="Invite guests" close={() => set(false)}>
          <Text style={ui.hint}>{invitationHint(event)}</Text>
          {!profiles.length && <Text style={ui.body}>All available guests are on your list.</Text>}
          {profiles.map(profile => (
            <Choice key={profile.id} label={profile.name} onPress={() => invite(profile.id)}><Avatar profile={profile} /></Choice>
          ))}
        </Sheet>
      )}
    </>
  )
}

function GuestActions({ guest, event }: GuestProps) {
  const { person, primary, pending, run, show, dialog, notice } = useGuestActions(event, guest)

  return (
    <View style={ui.wrap}>
      {primary && (
        <Button small disabled={pending} tone={primary.action === 'approve' ? 'dark' : 'outline'} icon={guest.checkedIn ? Check : undefined}
          label={primary.label} accessibilityLabel={primary.name} onPress={run} />
      )}
      <TextAction label="Remove" danger accessibilityLabel={`Remove ${person.name}`} onPress={show} />
      {dialog && <Confirm {...dialog}>{notice}</Confirm>}
    </View>
  )
}

function Roster({ event, active }: Props & { active: boolean }) {
  const { guests, profiles, query, search, searchable, empty } = useRoster(event)
  const stats = rosterCounts(event)

  return (
    <View style={ui.column}>
      <View style={ui.spread}>
        <Text style={ui.h3}>Guest list</Text>
        {active && event.privacy === 'private' && <InviteGuests event={event} />}
      </View>
      {active && event.state === 'draft' && <Text style={ui.hint}>{invitationHint(event)}</Text>}
      {(active || event.state === 'draft') && <ListSettingsButton event={event} />}
      <View style={styles.summary}>
        <Text style={ui.bold}>{stats.going} / {event.capacity} going · {stats.waiting} waiting</Text>
        <Text style={ui.body}>{stats.pending} {stats.pending === 1 ? 'request' : 'requests'} · {stats.attended} checked in</Text>
      </View>
      {searchable && (
        <Field label="Find a guest" placeholder="Search by name" autoCorrect={false} returnKeyType="search"
          value={query} onChangeText={search} clearButtonMode="while-editing" />
      )}
      {!guests.length && <Text accessibilityLiveRegion="polite" style={ui.hint}>{empty}</Text>}
      {guests.map(guest => {
        const profile = profiles[guest.id]
        return (
          <View key={guest.id} style={ui.stack}>
            <View style={ui.row}>
              <Avatar profile={profile} />
              <View style={ui.grow}>
                <Text style={ui.bold}>{profile.name}</Text>
                <Text style={ui.hint}>{guestLabel(event, guest, profile)}</Text>
              </View>
            </View>
            {active && <GuestActions event={event} guest={guest} />}
            <View style={ui.divider} />
          </View>
        )
      })}
    </View>
  )
}

function EventActions({ event, active }: Props & { active: boolean }) {
  const { submit, pending } = useEventplace()
  const target = { eventId: event.id, revision: event.revision }
  return (
    <View style={ui.column}>
      <View style={ui.wrap}>
        {active && <Button small icon={Pencil} label="Edit event" onPress={() => router.push(`/create?edit=${event.id}`)} />}
        <Button small tone="outline" icon={Copy} label="Duplicate" onPress={() => router.push(`/create?duplicate=${event.id}`)} />
      </View>
      {event.state === 'draft' && (
        <Button label="Publish event" disabled={pending} tone="sunny" onPress={() => submit({ type: 'publish', ...target })} />
      )}
      {event.state === 'published' && <Button label="View event" tone="outline" onPress={() => router.push(eventPath(event.id))} />}
    </View>
  )
}

function EndEvent({ event }: Props) {
  const { action, show, dialog, summary, notice } = useEndEvent(event, () => router.replace('/plans?tab=hosting'))

  return (
    <>
      <TextAction label={action} danger onPress={show} />
      {dialog && <Confirm {...dialog}>{summary}. {notice}</Confirm>}
    </>
  )
}

export default function Manage() {
  const { session } = useEventplace()
  const { id } = useLocalSearchParams<{ id: string }>()
  const event = session.events.find(item => item.id === id && item.hostId === session.me.id)
  if (!event) return <Unavailable />
  const { live, editable, rosterOpen, label } = management(event, session.now)

  return (
    <Page>
      <Toolbar title="Manage event"><ShareLink target={event} /></Toolbar>
      <Photo name={event.cover} small />
      <View style={ui.stack}>
        <View style={ui.line}>
          <Badge label={event.privacy === 'private' ? 'Invite only' : 'Public'} />
          <Badge label={label} good={live} />
        </View>
        <Text style={ui.h2}>{event.title}</Text>
        <Text style={ui.body}>{displayDate(event.start)} · {event.venue}</Text>
      </View>
      <PublicEventLink plan={event} />
      <EventActions event={event} active={editable} />
      <Roster key={`roster-${event.state}`} event={event} active={rosterOpen} />
      {live && <View style={ui.card}><Composer event={event} update /></View>}
      {event.canReadThread && <Discussion event={event} />}
      {editable && <EndEvent key={`end-${event.state}`} event={event} />}
    </Page>
  )
}

const styles = StyleSheet.create({
  summary: { ...ui.soft, backgroundColor: c.butter, gap: 3 }
})

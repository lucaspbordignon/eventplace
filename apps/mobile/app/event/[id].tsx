import { Text, View } from 'react-native'
import { useLocalSearchParams } from 'expo-router'
import { CalendarDays, HeartHandshake, MapPin } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import {
  displayDay, hasEnded, hostProfile, locationHint, priceLabel, recommend, responseHint, timeRange, type Listing
} from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { CategoryIcon, Photo } from '@/ui/brand'
import { Badge } from '@/ui/controls'
import { Discussion, Report } from '@/ui/discussion'
import { EventList, Save } from '@/ui/events'
import { Page, Toolbar, Unavailable } from '@/ui/frame'
import { GoingList } from '@/ui/going'
import { HostRow } from '@/ui/people'
import { Response } from '@/ui/response'
import { CalendarButton, PublicEventLink, ShareLink } from '@/ui/sharing'
import { ui } from '@/ui/theme'

function KeyDetails({ event }: { event: Listing }) {
  const { session } = useEventplace()
  return (
    <View style={ui.column}>
      <View style={ui.row}>
        <CalendarDays size={22} color={c.ink} />
        <View style={ui.grow}>
          <Text style={ui.bold}>{displayDay(event.start, 'long')}</Text>
          <Text style={ui.hint}>{timeRange(event)}</Text>
        </View>
      </View>
      <View style={ui.row}>
        <MapPin size={22} color={c.ink} />
        <View style={ui.grow}>
          <Text style={ui.bold}>{event.venue || event.city}</Text>
          <Text style={ui.hint}>{locationHint(event, session.now)}</Text>
        </View>
      </View>
      {event.solo && (
        <View style={ui.row}><HeartHandshake size={22} color={c.ink} /><Text style={ui.bold}>You can come solo</Text></View>
      )}
    </View>
  )
}

function EventTitle({ event }: { event: Listing }) {
  return (
    <View style={ui.column}>
      <Photo name={event.cover} />
      <View style={ui.spread}>
        <View style={ui.line}><CategoryIcon name={event.category} /><Text style={ui.label}>{event.category}</Text></View>
        <Text style={ui.bold}>{priceLabel(event.price)}</Text>
      </View>
      <Text style={ui.h1} accessibilityRole="header">{event.title}</Text>
      {(event.privacy === 'private' || event.state === 'cancelled' || event.checkedIn) && (
        <View style={ui.wrap}>
          {event.privacy === 'private' && <Badge label="Invite only" />}
          {event.state === 'cancelled' && <Badge label="Cancelled" />}
          {event.checkedIn && event.state === 'published' && <Badge label="Checked in" good />}
        </View>
      )}
      <KeyDetails event={event} />
    </View>
  )
}

export default function Detail() {
  const { id } = useLocalSearchParams<{ id: string }>()
  const { session } = useEventplace()
  const event = session.events.find(item => item.id === id)
  if (!event) return <Unavailable />
  const alternatives = event.privacy === 'public' ? recommend(session, event) : []
  const responded = ['going', 'waiting', 'pending'].includes(event.status) && !hasEnded(event, session.now)

  return (
    <Page footer={<Response event={event} />}>
      <Toolbar title="Event">
        <ShareLink target={event} />
        <Save event={event} />
      </Toolbar>
      <EventTitle event={event} />
      <PublicEventLink plan={event} />
      {responded && <Text style={ui.hint}>{responseHint(event)}</Text>}
      {event.goingList && <GoingList key={event.id} event={event} />}
      <View style={ui.divider} />
      <HostRow host={hostProfile(session, event)} />
      <CalendarButton event={event} />
      {Boolean(event.description) && (
        <View style={ui.stack}>
          <Text style={ui.h3}>About this event</Text>
          <Text style={ui.text}>{event.description}</Text>
        </View>
      )}
      {event.state === 'published' && <Discussion event={event} />}
      {event.state !== 'draft' && <Report eventId={event.id} />}
      {alternatives.length > 0 && (
        <View style={ui.column}><Text style={ui.h2}>Another night?</Text><EventList events={alternatives} /></View>
      )}
    </Page>
  )
}

import { StyleSheet, Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { MapPin } from 'lucide-react-native'

import { colors as c, radii } from '@eventplace/brand'
import { publicProfileEvents } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Avatar } from '@/ui/brand'
import { Button } from '@/ui/controls'
import { EventList } from '@/ui/events'
import { Empty, Page, Toolbar, Unavailable } from '@/ui/frame'
import { Block, CompanyPosts, Follow } from '@/ui/people'
import { ShareLink } from '@/ui/sharing'
import { ui } from '@/ui/theme'

export default function Host() {
  const { session } = useEventplace()
  const { id } = useLocalSearchParams<{ id: string }>()
  const host = session.profiles[id]
  if (!host?.id || host.kind === 'team') return <Unavailable />
  const own = session.me.id === id
  const events = publicProfileEvents(session, host)
  const blocked = session.me.blocked.includes(id)

  return (
    <Page>
      <Toolbar title={host.kind === 'person' ? 'Public profile' : 'Host profile'}><ShareLink target={host} /></Toolbar>
      <View style={styles.banner}>
        <Avatar profile={host} size="large" />
        <View style={ui.stack}>
          <Text style={ui.h2}>{host.name}</Text>
          <View style={ui.line}><MapPin size={16} color={c.ink} /><Text style={ui.label}>{host.city}</Text></View>
        </View>
        {Boolean(host.bio) && <Text style={ui.body}>{host.bio}</Text>}
        {own ? <Button label="Edit profile" onPress={() => router.navigate('/profile')} /> : (
          <View style={ui.row}><Follow host={host} /><Block host={host} /></View>
        )}
      </View>
      <CompanyPosts host={host} />
      <Text style={ui.h3}>{host.kind === 'person' ? 'Hosting' : 'Upcoming events'}</Text>
      {events.length && !blocked ? <EventList events={events} /> : (
        <Empty title={blocked ? 'Profile blocked' : 'No upcoming public events'} text="Discover more events nearby.">
          <Button label="Discover events" onPress={() => router.navigate('/')} />
        </Empty>
      )}
    </Page>
  )
}

const styles = StyleSheet.create({ banner: { ...ui.column, backgroundColor: c.butter, borderRadius: radii.card, padding: 22 } })

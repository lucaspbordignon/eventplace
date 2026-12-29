import { Text, View } from 'react-native'
import { router, useLocalSearchParams } from 'expo-router'
import { Plus } from 'lucide-react-native'

import { collection, emptyLibrary, followedHosts, planKeys, planTab, planTabs, type Library } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Button, Chip, Rail } from '@/ui/controls'
import { EventList } from '@/ui/events'
import { Empty, InboxButton, Page } from '@/ui/frame'
import { FollowedAnnouncements, HostLinks } from '@/ui/people'
import { ui } from '@/ui/theme'

function Results({ tab }: { tab: Library }) {
  const { session } = useEventplace()
  const events = collection(session, tab)
  const hosting = tab === 'hosting'
  if (events.length) return <EventList events={events} manage={hosting} />
  const [title, text] = emptyLibrary[tab]

  return (
    <Empty title={title} text={text}>
      <Button label={hosting ? 'Create event' : 'Discover events'} onPress={() => router.navigate(hosting ? '/create' : '/')} />
    </Empty>
  )
}

export function Plans() {
  const { session } = useEventplace()
  const tab = planTab(useLocalSearchParams<{ tab?: string }>().tab)

  return (
    <Page>
      <View style={ui.spread}><Text style={ui.h1}>My plans</Text><InboxButton /></View>
      <Rail>
        {planKeys.map(key => (
          <Chip label={planTabs[key]} key={key} selected={tab === key} onPress={() => router.setParams({ tab: key })} />
        ))}
      </Rail>
      {tab === 'following' && <><HostLinks hosts={followedHosts(session)} /><FollowedAnnouncements /></>}
      {tab === 'hosting' && <Button label="New event" icon={Plus} onPress={() => router.push('/create')} tone="sunny" />}
      <Results tab={tab} />
    </Page>
  )
}

export function Saved() {
  return (
    <Page>
      <View style={ui.spread}><Text style={ui.h1}>Saved</Text><InboxButton /></View>
      <Text style={ui.hint}>Ideas for later, just for you.</Text>
      <Results tab="saved" />
    </Page>
  )
}

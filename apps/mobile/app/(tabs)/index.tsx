import { Pressable, Text, View } from 'react-native'
import { router } from 'expo-router'

import { useDiscover, useEventplace } from '@eventplace/core/client'

import { Avatar, Logo } from '@/ui/brand'
import { Button, TextAction } from '@/ui/controls'
import { EventList } from '@/ui/events'
import { BrowseControls } from '@/ui/filters'
import { Empty, InboxButton, Page } from '@/ui/frame'
import { HostLinks } from '@/ui/people'
import { Spotlight } from '@/ui/spotlight'
import { ui } from '@/ui/theme'

export default function Discover() {
  const { session } = useEventplace()
  const { filters, change, reset, spotlight, cards, filtered, hosts, summary, empty } = useDiscover()
  return (
    <Page>
      <View style={ui.spread}>
        <Logo />
        <View style={ui.row}>
          <InboxButton />
          <Pressable accessibilityRole="button" accessibilityLabel="My profile" onPress={() => router.navigate('/profile')}>
            <Avatar profile={session.me} />
          </Pressable>
        </View>
      </View>
      <Spotlight {...spotlight} />
      <BrowseControls filters={filters} change={change} />
      <HostLinks hosts={hosts} />
      {filtered && (
        <View style={ui.spread}>
          <Text accessibilityLiveRegion="polite" style={[ui.bold, ui.flex]}>{summary}</Text>
          <TextAction label="Clear all" onPress={reset} />
        </View>
      )}
      {cards.length > 0 && <EventList events={cards} />}
      {!spotlight.events.length && !cards.length && (
        <Empty {...empty}>
          <Button label="Clear filters" onPress={reset} />
        </Empty>
      )}
    </Page>
  )
}

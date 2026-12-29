import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { Bell, ChevronRight } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import { useEventplace, useInbox, type InboxItem } from '@eventplace/core/client'

import { TextAction } from '@/ui/controls'
import { Report } from '@/ui/discussion'
import { Empty, Page, Toolbar } from '@/ui/frame'
import { ui } from '@/ui/theme'

function Receipt({ item }: { item: InboxItem }) {
  const { pending } = useEventplace()

  return (
    <View style={[ui.card, ui.stack, !item.read && styles.new]}>
      <Text style={ui.bold}>{item.title}</Text>
      <Text style={ui.hint}>{item.date}</Text>
      {(item.reportEventId || item.readLabel) && (
        <View style={ui.wrap}>
          {item.reportEventId && <Report eventId={item.reportEventId} />}
          {item.readLabel && <TextAction label="Mark as read" accessibilityLabel={item.readLabel} disabled={pending} onPress={item.markRead} />}
        </View>
      )}
    </View>
  )
}

function Message({ item }: { item: InboxItem }) {
  const { href } = item
  if (!href) return <Receipt item={item} />

  const open = () => {
    item.markRead()
    router.push(href)
  }

  return (
    <Pressable accessibilityRole="button" onPress={open}
      style={({ pressed }) => [ui.card, ui.row, !item.read && styles.new, pressed && ui.pressed]}>
      <Bell size={20} color={c.ink} />
      <View style={[ui.grow, ui.stack]}>
        {item.subject && <Text style={ui.body}>{item.subject}</Text>}
        <Text style={ui.bold}>{item.title}</Text><Text style={ui.hint}>{item.date}</Text>
      </View>
      <ChevronRight size={20} color={c.ink} />
    </Pressable>
  )
}

export default function Inbox() {
  const { items, unread, pending, markAll } = useInbox()
  return (
    <Page>
      <Toolbar title="Inbox">
        {unread && <TextAction label="Mark all read" disabled={pending} onPress={markAll} />}
      </Toolbar>
      {!items.length && <Empty title="All caught up" text="Invitations and event updates will land here." />}
      <View style={ui.column}>
        {items.map(item => <Message key={item.id} item={item} />)}
      </View>
    </Page>
  )
}

const styles = StyleSheet.create({ new: { backgroundColor: c.butter, borderColor: c.butter } })

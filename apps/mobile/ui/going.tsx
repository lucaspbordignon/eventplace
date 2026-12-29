import { Pressable, StyleSheet, Text, View } from 'react-native'
import { router } from 'expo-router'
import { ArrowUpRight, ChevronRight, UsersRound } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import { profilePath, type Listing } from '@eventplace/core'
import { useGoingList } from '@eventplace/core/client'

import { Avatar } from '@/ui/brand'
import { Badge, Toggle } from '@/ui/controls'
import { Sheet } from '@/ui/frame'
import { ui } from '@/ui/theme'

function SharedNames({ people, me, close }: ReturnType<typeof useGoingList>) {
  return (
    <Sheet title="Who’s going" close={close} showError={false}>
      <Text style={ui.hint}>Only confirmed guests who choose to share appear here.</Text>
      {!people.length && <Text style={ui.body}>No names shared yet.</Text>}
      {people.map(person => (
        <Pressable key={person.id} accessibilityRole="button" style={({ pressed }) => [ui.row, pressed && ui.pressed]}
          onPress={() => { close(); router.push(profilePath(person.id)) }}>
          <Avatar profile={person} /><Text style={[ui.bold, ui.grow]}>{person.name}</Text>
          {person.id === me.id && <Badge label="You" good />}
          <ArrowUpRight size={18} color={c.ink} />
        </Pressable>
      ))}
    </Sheet>
  )
}

export function GoingList({ event }: { event: Listing }) {
  const list = useGoingList(event)
  const { people, summary, open, show, toggle } = list

  return (
    <View style={ui.stack}>
      <Pressable accessibilityRole="button" onPress={show}
        style={({ pressed }) => [ui.row, styles.preview, pressed && ui.pressed]}>
        <View style={ui.grow}><Text style={ui.h4}>Who’s going</Text><Text style={ui.hint}>{summary}</Text></View>
        <View style={styles.faces}>
          {!people.length && <UsersRound size={22} color={c.ink} />}
          {people.slice(0, 3).map(person => (
            <View key={person.id} style={styles.face}><Avatar profile={person} size="small" /></View>
          ))}
        </View>
        <ChevronRight size={18} color={c.ink} />
      </Pressable>
      {toggle && <Toggle label="Show me as going" {...toggle} />}
      {open && <SharedNames {...list} />}
    </View>
  )
}

const styles = StyleSheet.create({
  preview: { minHeight: 52, gap: 8 },
  faces: { flexDirection: 'row', paddingLeft: 12 },
  face: { borderWidth: 2, borderRadius: 20, borderColor: c.paper, marginLeft: -12 }
})

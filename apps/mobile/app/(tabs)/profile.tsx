import { useState } from 'react'
import { Text, View } from 'react-native'
import { router } from 'expo-router'
import { ArrowUpRight, Pencil } from 'lucide-react-native'

import { categories, cities, demoVisitors, profilePath } from '@eventplace/core'
import { useEventplace, useInterests, useProfileEditor, type PreferenceConflict } from '@eventplace/core/client'

import { useSwitchGuest } from '@/ui/account'
import { Avatar, CategoryIcon, Flower } from '@/ui/brand'
import { Button, Chip, Choice, Field } from '@/ui/controls'
import { InboxButton, Page, Sheet } from '@/ui/frame'
import { Block } from '@/ui/people'
import { ui } from '@/ui/theme'

function ReloadSettings({ warning, reload }: PreferenceConflict) {
  if (!warning) return null

  return (
    <View style={ui.stack}>
      <Text style={[ui.hint, ui.danger]} accessibilityRole="alert">{warning}</Text>
      <Button label="Discard edits and reload" tone="outline" onPress={reload} />
    </View>
  )
}

function EditProfile({ close }: { close: () => void }) {
  const { input, patch, disabled, save, warning, reload } = useProfileEditor()

  async function submit() {
    if (await save()) close()
  }

  return (
    <Sheet title="Edit profile" close={close}>
      <Field label="Display name" value={input.name} onChangeText={name => patch({ name })} maxLength={48} />
      <Text style={ui.label}>Home city</Text>
      <View style={ui.wrap}>
        {cities.map(city => <Chip label={city} selected={input.city === city} key={city} onPress={() => patch({ city })} />)}
      </View>
      <Field label="Bio" value={input.bio} onChangeText={bio => patch({ bio })} maxLength={280} multiline />
      <Text style={ui.hint}>Your name, city and bio are public. Plans, follows and saves stay private.</Text>
      <ReloadSettings warning={warning} reload={reload} />
      <Button label="Save profile" disabled={disabled} onPress={submit} />
    </Sheet>
  )
}

function Interests() {
  const { selected, toggle, disabled, save, warning, reload } = useInterests()

  return (
    <View style={ui.column}>
      <Text style={ui.h3}>What’s your thing?</Text>
      <Text style={ui.hint}>Pick a few favorites to see them first in Discover.</Text>
      <View style={ui.wrap}>
        {categories.map(name => (
          <Chip key={name} label={name} selected={selected.includes(name)} onPress={() => toggle(name)}>
            <CategoryIcon name={name} />
          </Chip>
        ))}
      </View>
      <ReloadSettings warning={warning} reload={reload} />
      <Button label="Save interests" disabled={disabled} tone="outline" onPress={save} />
    </View>
  )
}

function Switcher() {
  const { session: { me, profiles } } = useEventplace()
  const change = useSwitchGuest()

  return (
    <View style={ui.card}>
      <View style={ui.line}><Flower size={28} /><Text style={ui.h3}>Switch demo guest</Text></View>
      <Text style={ui.hint}>Try a different guest to respond to a private invitation. Use fictional details only.</Text>
      {demoVisitors.map(id => (
        <Choice key={id} label={profiles[id].name} selected={id === me.id} onPress={() => change(id)}>
          <Avatar profile={profiles[id]} size="small" />
        </Choice>
      ))}
    </View>
  )
}

export default function Profile() {
  const { session: { me, profiles } } = useEventplace()
  const [editing, edit] = useState(false)
  return (
    <Page>
      <View style={ui.spread}><Text style={ui.h1}>Profile</Text><InboxButton /></View>
      <View style={ui.row}>
        <Avatar profile={me} size="large" />
        <View style={[ui.grow, ui.stack]}>
          <Text style={ui.h3}>{me.name}</Text>
          <Text style={ui.hint}>{me.city}</Text>
        </View>
      </View>
      {Boolean(me.bio) && <Text style={ui.text}>{me.bio}</Text>}
      <View style={ui.wrap}>
        <Button label="Edit profile" small icon={Pencil} onPress={() => edit(true)} />
        <Button label="Public page" icon={ArrowUpRight} small tone="outline" onPress={() => router.push(profilePath(me.id))} />
      </View>
      <View style={ui.divider} />
      <Interests />
      <Switcher />
      <View style={ui.column}>
        <Text style={ui.h3}>Blocked profiles</Text>
        {!me.blocked.length && <Text style={ui.hint}>No profiles blocked.</Text>}
        {me.blocked.map(id => (
          <View key={id} style={ui.spread}>
            <Text style={[ui.label, ui.flex]}>{profiles[id].name}</Text>
            <Block host={profiles[id]} named />
          </View>
        ))}
      </View>
      {editing && <EditProfile close={() => edit(false)} />}
    </Page>
  )
}

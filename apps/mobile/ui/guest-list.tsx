import { useState } from 'react'
import { Pressable, Text, View } from 'react-native'
import { Eye, LockKeyhole, Pencil } from 'lucide-react-native'

import { colors as c } from '@eventplace/brand'
import { guestListAudiences, type Listing } from '@eventplace/core'
import { useListSettings, type GuestListField } from '@eventplace/core/client'

import { Button, Chip } from '@/ui/controls'
import { Sheet } from '@/ui/frame'
import { ui } from '@/ui/theme'

export function ListAudience({ field }: { field: GuestListField }) {
  return (
    <View style={ui.stack}>
      <Text style={ui.bold}>Who can see guest names?</Text>
      <View style={ui.wrap}>
        {field.options.map(({ value, label }) => (
          <Chip label={label} key={value} selected={field.selected === value} onPress={() => field.choose(value)} />
        ))}
      </View>
      <Text style={ui.hint}>{field.hint}</Text>
      {Boolean(field.warning) && <Text accessibilityLiveRegion="polite" style={[ui.hint, ui.danger]}>{field.warning}</Text>}
    </View>
  )
}

function ListSettings({ event, close }: { event: Listing; close: () => void }) {
  const { list, warning, disabled, save } = useListSettings(event, close)

  return (
    <Sheet title="Guest list visibility" close={close} showError={!warning}>
      <ListAudience field={list} />
      {Boolean(warning) && <Text accessibilityRole="alert" style={[ui.hint, ui.danger]}>{warning}</Text>}
      <Button label="Save visibility" disabled={disabled} onPress={save} />
    </Sheet>
  )
}

export function ListSettingsButton({ event }: { event: Listing }) {
  const [open, show] = useState(false)
  const audience = event.guestListAudience || 'host'
  const Icon = audience === 'host' ? LockKeyhole : Eye
  const label = `Who’s going: ${guestListAudiences[audience]}`

  return (
    <>
      <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={() => show(true)}
        style={({ pressed }) => [ui.row, ui.soft, pressed && ui.pressed]}>
        <Icon size={19} color={c.ink} /><Text style={[ui.label, ui.grow]}>{label}</Text><Pencil size={16} color={c.ink} />
      </Pressable>
      {open && <ListSettings event={event} close={() => show(false)} />}
    </>
  )
}

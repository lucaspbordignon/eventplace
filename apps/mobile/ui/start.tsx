import { useState } from 'react'
import { Platform, Text, View } from 'react-native'
import DateTimePicker from '@react-native-community/datetimepicker'
import { CalendarDays, Clock } from 'lucide-react-native'

import { colors } from '@eventplace/brand'
import { clock, displayDay } from '@eventplace/core'

import { Button } from '@/ui/controls'
import { ui } from '@/ui/theme'

interface Props { start: string; change: (start: string) => void }

export function Start({ start, change }: Props) {
  const [mode, select] = useState<'time' | 'date'>()
  const value = new Date(`${start}:00Z`)
  function update(date: Date) {
    select(undefined)
    change(date.toISOString().slice(0, 16))
  }

  if (Platform.OS === 'ios') return (
    <View style={ui.stack}>
      <Text style={ui.label}>Start · Lisbon time</Text>
      <DateTimePicker mode="datetime" display="compact" value={value} timeZoneName="UTC"
        accentColor={colors.rust} themeVariant="light" onValueChange={(_, date) => update(date)} />
    </View>
  )

  return (
    <View style={ui.stack}>
      <Text style={ui.label}>Start · Lisbon time</Text>
      <View style={ui.wrap}>
        <Button small label={displayDay(start)} icon={CalendarDays} onPress={() => select('date')} tone="outline" />
        <Button small label={clock(start)} icon={Clock} onPress={() => select('time')} tone="outline" />
      </View>
      {mode && <DateTimePicker mode={mode} value={value} timeZoneName="UTC" onDismiss={() => select(undefined)} onValueChange={(_, date) => update(date)} />}
    </View>
  )
}

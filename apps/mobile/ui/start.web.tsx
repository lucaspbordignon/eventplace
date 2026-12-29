import { useState } from 'react'
import { View } from 'react-native'

import { dayOf, timeOf } from '@eventplace/core'

import { Field } from '@/ui/controls'
import { ui } from '@/ui/theme'

export function Start({ start, change }: { start: string; change: (start: string) => void }) {
  const [day, setDay] = useState(dayOf(start))
  const [time, setTime] = useState(timeOf(start))

  return (
    <View style={ui.row}>
      <View style={ui.grow}>
        <Field label="Date · YYYY-MM-DD" value={day} maxLength={10} onChangeText={next => {
          setDay(next)
          change(`${next}T${time}`)
        }} />
      </View>
      <View style={ui.grow}>
        <Field label="Lisbon time · HH:MM" value={time} maxLength={5} onChangeText={next => {
          setTime(next)
          change(`${day}T${next}`)
        }} />
      </View>
    </View>
  )
}

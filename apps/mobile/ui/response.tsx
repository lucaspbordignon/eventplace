import { Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Haptics from 'expo-haptics'

import { priceLabel, registration, responseHint, statusText, type Listing } from '@eventplace/core'
import { useEventplace, useRsvp } from '@eventplace/core/client'

import { Button, TextAction } from '@/ui/controls'
import { Confirm } from '@/ui/frame'
import { ui } from '@/ui/theme'

interface Props { event: Listing }

function Attendance({ event }: Props) {
  const { submit } = useEventplace()
  if (event.status !== 'going') return <Text style={ui.bold}>Event ended</Text>
  if (event.attendance) return <Text style={[ui.label, ui.success]}>Thanks for your private feedback.</Text>
  return (
    <View style={ui.spread}>
      <Text style={[ui.label, ui.grow]}>Did you make it?</Text>
      {(['yes', 'no'] as const).map(answer => (
        <Button key={answer} small label={answer === 'yes' ? 'Yes!' : 'I missed it'} tone={answer === 'yes' ? 'dark' : 'outline'}
          onPress={() => submit({ type: 'attendance', eventId: event.id, answer })} />
      ))}
    </View>
  )
}

function Registration({ event, response }: Props & { response: ReturnType<typeof registration> }) {
  const celebrate = () => Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {})
  const { pending, leave, invite, label, respond, decline, dialog, notice } = useRsvp(event, response, () => router.replace('/plans'), celebrate)
  const info = leave ? statusText[event.status] : priceLabel(event.price)

  return (
    <>
      {!leave && <Text style={ui.hint}>{responseHint(event)}</Text>}
      <View style={ui.spread}>
        {invite ? <TextAction label="Decline" onPress={decline} /> : (
          <Text style={[ui.bold, ui.grow, leave && ui.success]}>{info}</Text>
        )}
        <Button label={label} tone={leave ? 'outline' : 'sunny'} onPress={respond} disabled={pending} />
      </View>
      {dialog && <Confirm {...dialog}>{notice}</Confirm>}
    </>
  )
}

export function Response({ event }: Props) {
  const { session } = useEventplace()
  const response = registration(event, session.me, session.now)
  const { mode, label } = response
  if (mode === 'past') return <Attendance event={event} />
  if (mode === 'closed') return <Text style={ui.bold}>{label}</Text>
  if (mode === 'manage') return <Button label={label} onPress={() => router.push(`/manage/${event.id}`)} />
  return <Registration key={event.id} event={event} response={response} />
}

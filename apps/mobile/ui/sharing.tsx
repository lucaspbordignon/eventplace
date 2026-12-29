import { useState } from 'react'
import { Linking, Platform, Pressable, Share, Text, View } from 'react-native'
import { router } from 'expo-router'
import * as Clipboard from 'expo-clipboard'
import { ArrowUpRight, CalendarPlus, CalendarX, Copy, Download, Share2, Users } from 'lucide-react-native'

import { colors } from '@eventplace/brand'
import { calendarAction, eventPath, meetupSource, publicLink, type Listing, type Profile, type PublicLink } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Button, IconButton } from '@/ui/controls'
import { Sheet } from '@/ui/frame'
import { baseUrl, ui } from '@/ui/theme'

function usePublicFile() {
  const { flash } = useEventplace()
  return (path: string) => Linking.openURL(baseUrl + path).catch(() => flash('Couldn’t open that link. Try again.', true))
}

export function PublicEventLink({ plan }: { plan: Listing }) {
  const { session } = useEventplace()
  const source = meetupSource(plan, session)
  if (!source) return null
  const { event, date, hint } = source

  return (
    <Pressable accessibilityRole="button" style={({ pressed }) => [ui.card, pressed && ui.pressed]}
      onPress={() => router.push(eventPath(event.id))}>
      <View style={ui.spread}>
        <View style={ui.grow}>
          <Text style={ui.bold}>{event.title}</Text>
          <Text style={ui.hint}>{date}</Text>
        </View>
        <ArrowUpRight size={20} color={colors.ink} />
      </View>
      <Text style={[ui.hint, event.state === 'cancelled' && ui.danger]}>{hint}</Text>
    </Pressable>
  )
}

export function CalendarButton({ event }: { event: Listing }) {
  const open = usePublicFile()
  const { session } = useEventplace()
  const label = calendarAction(event, session.now)
  if (!label) return null
  const icon = event.state === 'cancelled' ? CalendarX : CalendarPlus

  return <Button label={label} icon={icon} tone="outline" onPress={() => open(`/api/calendar/${event.id}`)} />
}

function SharePanel({ link, close }: { link: PublicLink; close: () => void }) {
  const { flash } = useEventplace()
  const open = usePublicFile()
  const url = baseUrl + link.path
  const [copied, setCopied] = useState(false)
  async function copy() {
    try {
      if (!await Clipboard.setStringAsync(url)) throw new Error()
      setCopied(true)
    } catch {
      flash('Press and hold the link above to copy it.', true)
    }
  }
  async function share() {
    try {
      await Share.share({ message: `${link.text}\n${url}`, title: link.title })
    } catch (error) {
      if ((error as Error).name !== 'AbortError') flash('Try copying the link instead.', true)
    }
  }
  return (
    <Sheet title={link.heading} close={close}>
      <Text style={ui.h3}>{link.title}</Text>
      <Text style={ui.hint}>{link.hint}</Text>
      <Text style={ui.body} selectable>{url}</Text>
      {Platform.OS !== 'web' && <Button label="Share with friends" tone="sunny" icon={Share2} onPress={share} />}
      <Button label={copied ? 'Link copied' : 'Copy link'} icon={Copy} onPress={copy} />
      {link.eventId && <Button label="View invitation" tone="outline" icon={Download} onPress={() => open(`/api/card/${link.eventId}`)} />}
      {link.canMeet && (
        <Button label="Make a private plan" tone="outline" icon={Users} onPress={() => {
          close()
          router.push(`/create?meet=${link.eventId}`)
        }} />
      )}
    </Sheet>
  )
}

export function ShareLink({ target }: { target: Listing | Profile }) {
  const [open, show] = useState(false)
  const { session } = useEventplace()
  const link = publicLink(target, session)
  if (!link) return null

  return (
    <>
      <IconButton label={link.label} onPress={() => show(true)}><Share2 size={19} color={colors.ink} /></IconButton>
      {open && <SharePanel link={link} close={() => show(false)} />}
    </>
  )
}

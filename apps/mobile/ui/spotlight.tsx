import { Pressable, StyleSheet, Text, View } from 'react-native'
import { LinearGradient } from 'expo-linear-gradient'
import Svg, { Path } from 'react-native-svg'
import { ArrowRight, ArrowUpRight, CalendarDays, MapPin, Zap } from 'lucide-react-native'

import { colors as c, doodles, fonts } from '@eventplace/brand'
import { displayDate, type Listing } from '@eventplace/core'
import type { SpotlightProps } from '@eventplace/core/client'

import { Flower, Photo } from '@/ui/brand'
import { IconButton } from '@/ui/controls'
import { openEvent, Save } from '@/ui/events'
import { ui } from '@/ui/theme'

function Sticker() {
  return (
    <View style={styles.sticker}>
      <Svg viewBox="0 0 24 24" width={22} height={22} aria-hidden>
        <Path fill={c.white} d={doodles.sparkle} />
      </Svg>
      <Flower fill={c.sunshine} size={64} />
    </View>
  )
}

function FeatureLabel({ event }: { event: Listing }) {
  return (
    <Pressable accessibilityRole="button" onPress={() => openEvent(event)} style={styles.label}>
      <View style={styles.kicker}>
        <Zap color={c.ink} size={13} fill={c.ink} />
        <Text style={styles.kickerText}>Spotlight</Text>
      </View>
      <Text style={styles.title} numberOfLines={2} adjustsFontSizeToFit minimumFontScale={.75}>{event.title}</Text>
      <View style={ui.line}>
        <CalendarDays size={16} color={c.white} /><Text style={styles.facts}>{displayDate(event.start)}</Text>
      </View>
      <View style={ui.line}>
        <MapPin size={16} color={c.white} /><Text numberOfLines={1} style={styles.facts}>{event.venue}</Text>
      </View>
    </Pressable>
  )
}

export function Spotlight({ events, index, go }: SpotlightProps) {
  if (!events.length) return null
  const event = events[index]

  return (
    <View style={styles.hero}>
      <Photo name={event.cover} style={StyleSheet.absoluteFill} />
      <LinearGradient colors={['#1b0a1300', '#190d149e', '#10090eee']} locations={[0, .44, 1]} style={StyleSheet.absoluteFill} />
      <Sticker />
      <FeatureLabel event={event} />
      <View style={ui.spread}>
        <View style={ui.line}>
          <Pressable accessibilityRole="button" accessibilityLabel="View event" onPress={() => openEvent(event)}
            style={({ pressed }) => [styles.viewButton, pressed && ui.pressed]}>
            <Text style={ui.label}>View event</Text><ArrowUpRight size={18} color={c.ink} />
          </Pressable>
          <Save event={event} glass />
        </View>
        {events.length > 1 && (
          <IconButton glass label="Next featured event" onPress={() => go((index + 1) % events.length)}>
            <ArrowRight size={20} color={c.white} />
          </IconButton>
        )}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  hero: {
    minHeight: 330, justifyContent: 'flex-end', gap: 20, borderRadius: 25, overflow: 'hidden',
    backgroundColor: '#38221e', padding: 21, paddingTop: 94
  },
  sticker: { position: 'absolute', top: 18, right: 21, flexDirection: 'row', transform: [{ rotate: '24deg' }] },
  label: { gap: 6, alignItems: 'flex-start' },
  kicker: { ...ui.line, backgroundColor: c.sunshine, borderRadius: 22, paddingHorizontal: 11, paddingVertical: 6 },
  kickerText: { ...ui.overline, fontSize: 10, color: c.ink },
  title: { ...ui.h1, color: c.white, fontSize: 37, letterSpacing: -1.85, marginVertical: 4 },
  facts: { fontSize: 14, fontFamily: fonts.medium, lineHeight: 20, color: c.white, flexShrink: 1 },
  viewButton: { ...ui.line, backgroundColor: c.sunshine, minHeight: 44, paddingHorizontal: 18, borderRadius: 26, gap: 10, marginRight: 4 }
})

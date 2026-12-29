import { Platform, Pressable, StyleSheet, Text, View } from 'react-native'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, usePathname } from 'expo-router'
import { Tabs } from 'expo-router/js-tabs'
import { CalendarDays, Compass, Heart, Plus, UserRound } from 'lucide-react-native'

import { colors as c, fonts } from '@eventplace/brand'

import { ui } from '@/ui/theme'

const destinations = [
  { label: 'Discover', href: '/', icon: Compass },
  { label: 'My plans', href: '/plans', icon: CalendarDays },
  { label: 'Create event', href: '/create', icon: Plus },
  { label: 'Saved', href: '/saved', icon: Heart },
  { label: 'Profile', href: '/profile', icon: UserRound }
] as const

const tabRole = Platform.OS === 'web' ? 'link' : 'tab'

function BottomBar() {
  const path = usePathname()
  return (
    <SafeAreaView edges={['bottom']} style={styles.container}>
      <View role="navigation" style={styles.bar}>
        {destinations.map(({ label, href, icon: Icon }) => {
          const active = path === href
          const create = href === '/create'
          const color = active ? c.rust : c.slate
          return (
            <Pressable key={label} accessibilityRole={create ? 'button' : tabRole} accessibilityLabel={label}
              aria-current={active ? 'page' : undefined} accessibilityState={{ selected: active }} onPress={() => router.navigate(href)}
              style={({ pressed }) => [styles.tab, pressed && ui.pressed]}>
              {create ? <View style={styles.add}><Plus size={25} color={c.ink} /></View> : (
                <>
                  <Icon color={color} strokeWidth={active ? 2.5 : 2} size={23} />
                  <Text style={[styles.caption, active && styles.active]}>{label}</Text>
                </>
              )}
            </Pressable>
          )
        })}
      </View>
    </SafeAreaView>
  )
}

export default function TabLayout() {
  return (
    <Tabs tabBar={() => <BottomBar />} screenOptions={{ headerShown: false }}>
      <Tabs.Screen name="index" />
      <Tabs.Screen name="plans" />
      <Tabs.Screen name="saved" />
      <Tabs.Screen name="profile" />
    </Tabs>
  )
}

const styles = StyleSheet.create({
  container: { backgroundColor: c.paper, borderTopWidth: 1, borderColor: c.line },
  bar: { flexDirection: 'row', minHeight: 68, paddingHorizontal: 6, paddingVertical: 8, maxWidth: 680, width: '100%', alignSelf: 'center' },
  tab: { flex: 1, justifyContent: 'center', alignItems: 'center', gap: 5 },
  add: { width: 50, height: 50, borderRadius: 25, backgroundColor: c.sunshine, alignItems: 'center', justifyContent: 'center' },
  caption: { fontFamily: fonts.bold, color: c.slate, fontSize: 11, lineHeight: 14 },
  active: { color: c.rust }
})

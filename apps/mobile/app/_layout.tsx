import { StyleSheet, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { Stack } from 'expo-router'
import { StatusBar } from 'expo-status-bar'
import { useFonts } from 'expo-font'
import { BricolageGrotesque_800ExtraBold } from '@expo-google-fonts/bricolage-grotesque/800ExtraBold'
import { DMSans_400Regular } from '@expo-google-fonts/dm-sans/400Regular'
import { DMSans_500Medium } from '@expo-google-fonts/dm-sans/500Medium'
import { DMSans_700Bold } from '@expo-google-fonts/dm-sans/700Bold'

import { colors } from '@eventplace/brand'

import { GuestSession, Waiting } from '@/ui/account'

export default function RootLayout() {
  const reducedMotion = useReducedMotion()
  const [ready, error] = useFonts({ BricolageGrotesque_800ExtraBold, DMSans_400Regular, DMSans_500Medium, DMSans_700Bold })
  if (!ready && !error) return <Waiting />

  return (
    <View style={styles.root} role="main">
      <StatusBar style="dark" />
      <GuestSession>
        <Stack screenOptions={{ headerShown: false, contentStyle: styles.screen, animation: reducedMotion ? 'none' : 'default' }} />
      </GuestSession>
    </View>
  )
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper },
  screen: { backgroundColor: colors.paper }
})

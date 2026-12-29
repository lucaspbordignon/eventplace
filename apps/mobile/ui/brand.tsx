import { Text, View, StyleSheet } from 'react-native'
import Svg, { G, Path } from 'react-native-svg'
import { Image, type ImageProps } from 'expo-image'
import { Sparkles } from 'lucide-react-native'

import { categoryArt, colors, fonts, poppy } from '@eventplace/brand'
import type { Category, Cover, Profile } from '@eventplace/core'

import { imageUrl, ui } from '@/ui/theme'

export function Flower({ size = 38, fill = colors.poppy }: { size?: number; fill?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 72 72" aria-hidden>
      <G transform="rotate(-12 36 36)">
        <Path d={poppy.bloom} fill={fill} />
        <Path d={poppy.eyes} fill={colors.ink} />
        <Path d={poppy.smile} stroke={colors.ink} fill="none" strokeWidth={4} strokeLinecap="round" />
      </G>
    </Svg>
  )
}

export function Logo() {
  return (
    <View style={ui.line}>
      <Flower />
      <Text style={styles.logo}>eventplace</Text>
    </View>
  )
}

export function CategoryIcon({ name }: { name: Category | 'All' }) {
  if (name === 'All') return <Sparkles size={18} stroke={colors.ink} fill={colors.sunshine} />
  const art = categoryArt[name]

  return (
    <Svg width={21} height={21} viewBox="0 0 24 24" aria-hidden>
      <G stroke={colors.ink} strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
        <Path d={art.shape} fill={art.fill} />
        {Boolean(art.lines) && <Path d={art.lines} fill="none" />}
      </G>
    </Svg>
  )
}

export function Photo({ name, small = false, style = ui.image }: {
  name: Cover | Profile['avatar']; small?: boolean; style?: ImageProps['style']
}) {
  return <Image source={imageUrl(name, small)} accessible={false} accessibilityLabel="" style={style} />
}

export function Avatar({ profile, size = 'medium' }: { profile: Profile; size?: 'small' | 'medium' | 'large' }) {
  return <Photo name={profile.avatar} small style={[styles.avatar, styles[size]]} />
}

const styles = StyleSheet.create({
  logo: { fontFamily: fonts.title, color: colors.ink, fontSize: 28, letterSpacing: -1.8, paddingBottom: 3 },
  avatar: { backgroundColor: colors.mist, borderRadius: 100 },
  small: { width: 30, height: 30 },
  medium: { width: 44, height: 44 },
  large: { width: 78, height: 78 }
})

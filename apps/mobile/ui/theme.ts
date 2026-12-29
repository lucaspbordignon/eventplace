import { Platform, StyleSheet } from 'react-native'

import { colors as c, fonts, radii, space } from '@eventplace/brand'
import { photo, type Cover, type Portrait } from '@eventplace/core'

const localHost = Platform.OS === 'android' ? '10.0.2.2' : '127.0.0.1'
export const baseUrl = process.env.EXPO_PUBLIC_API_URL || `http://${localHost}:3000`
export const imageUrl = (name: Cover | Portrait, small = false) => baseUrl + photo(name, small)

const title = { fontFamily: fonts.title, color: c.ink }
const regular = { fontFamily: fonts.body, color: c.ink }

export const ui = StyleSheet.create({
  shell: { flex: 1, backgroundColor: c.paper },
  frame: { flex: 1, width: '100%', maxWidth: 680, alignSelf: 'center' },
  page: { paddingHorizontal: space.edge, paddingTop: 12, paddingBottom: 48, gap: 24 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 18, padding: 24 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  spread: { flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'space-between' },
  wrap: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  grow: { flex: 1, minWidth: 0 },
  flex: { flexShrink: 1 },
  stack: { gap: 7 },
  column: { gap: 16 },
  section: { gap: 24 },
  card: { backgroundColor: c.white, borderWidth: 1, borderColor: c.line, padding: 18, borderRadius: radii.card, gap: 16 },
  soft: { backgroundColor: c.mist, padding: 18, borderRadius: radii.card, gap: 12 },
  divider: { height: 1, backgroundColor: c.line },
  h1: { ...title, fontSize: 38, lineHeight: 41, letterSpacing: -1.7 },
  h2: { ...title, fontSize: 30, lineHeight: 34, letterSpacing: -1.3 },
  h3: { ...title, fontSize: 23, lineHeight: 27, letterSpacing: -.8 },
  h4: { ...title, fontSize: 19, lineHeight: 23, letterSpacing: -.5 },
  text: { ...regular, fontSize: 16, lineHeight: 24 },
  body: { ...regular, fontSize: 15, lineHeight: 22 },
  bold: { fontFamily: fonts.bold, fontSize: 16, lineHeight: 22, color: c.ink, letterSpacing: -.25 },
  hint: { ...regular, color: c.slate, fontSize: 14, lineHeight: 20 },
  label: { fontFamily: fonts.bold, color: c.ink, fontSize: 14, lineHeight: 20 },
  overline: { fontFamily: fonts.bold, color: c.slate, textTransform: 'uppercase', fontSize: 12, letterSpacing: 1 },
  white: { color: c.white },
  muted: { color: c.slate },
  success: { color: c.pine },
  danger: { color: c.berry },
  centered: { textAlign: 'center' },
  image: { backgroundColor: c.mist, width: '100%', aspectRatio: 1.5, borderRadius: radii.card },
  disabled: { opacity: .48 },
  pressed: { transform: [{ scale: .975 }], opacity: .85 },
  rail: { marginHorizontal: -space.edge },
  railItems: { paddingHorizontal: space.edge, gap: 8, alignItems: 'center' }
})

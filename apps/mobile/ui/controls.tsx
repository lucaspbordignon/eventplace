import type { ReactNode } from 'react'
import {
  Platform, Pressable, ScrollView, StyleSheet, Switch, Text, TextInput, View, type TextInputProps
} from 'react-native'
import { Check, type LucideIcon } from 'lucide-react-native'

import { colors as c, fonts, radii } from '@eventplace/brand'

import { ui } from '@/ui/theme'

interface Action {
  label: string
  onPress: () => void
  disabled?: boolean
  accessibilityLabel?: string
}

type Tone = 'dark' | 'sunny' | 'outline' | 'danger' | 'soft'
interface ButtonProps extends Action { tone?: Tone; icon?: LucideIcon; small?: boolean; selected?: boolean }

export function Button({ label, onPress, disabled, accessibilityLabel, tone = 'dark', icon: Icon, small, selected }: ButtonProps) {
  const reversed = tone === 'dark' || tone === 'danger'

  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || label}
      accessibilityState={{ selected, disabled }} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.button, styles[tone], small && styles.small, disabled && ui.disabled, pressed && ui.pressed]}>
      {Icon && <Icon size={18} color={reversed ? c.white : c.ink} />}
      <Text style={[small ? ui.label : ui.bold, ui.centered, ui.flex, reversed && ui.white]}>{label}</Text>
    </Pressable>
  )
}

export function TextAction({ label, onPress, disabled, danger, accessibilityLabel }: Action & { danger?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={accessibilityLabel || label} disabled={disabled}
      onPress={onPress} style={({ pressed }) => [styles.textAction, disabled && ui.disabled, pressed && ui.pressed]}>
      <Text style={[styles.link, danger && ui.danger]}>{label}</Text>
    </Pressable>
  )
}

export function IconButton({ label, onPress, children, disabled, selected, glass }: Action & {
  children: ReactNode; selected?: boolean; glass?: boolean
}) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected, disabled }}
      disabled={disabled} onPress={onPress} style={({ pressed }) => [styles.circle, glass && styles.glass, pressed && ui.pressed]}>
      {children}
    </Pressable>
  )
}

export function Chip({ label, onPress, children, selected, disabled }: Action & { children?: ReactNode; selected?: boolean }) {
  return (
    <Pressable accessibilityLabel={label} accessibilityRole="button" accessibilityState={{ selected, disabled }}
      aria-pressed={selected} disabled={disabled} onPress={onPress}
      style={({ pressed }) => [styles.chip, selected && styles.dark, pressed && ui.pressed]}>
      {children}<Text style={[ui.label, ui.flex, selected && ui.white]}>{label}</Text>
    </Pressable>
  )
}

export function Choice({ label, children, onPress, selected }: Action & { children?: ReactNode; selected?: boolean }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected }} onPress={onPress}
      style={({ pressed }) => [styles.choice, (selected || pressed) && styles.soft]}>
      {children}<Text style={[ui.bold, ui.grow]}>{label}</Text>{selected && <Check size={20} color={c.ink} />}
    </Pressable>
  )
}

export function Toggle({ label, checked, change, disabled, hint }: {
  label: string; checked: boolean; change: (value: boolean) => void; disabled?: boolean; hint?: string
}) {
  const web = Platform.OS === 'web'
  const name = web && hint ? `${label}. ${hint}` : label
  const target = web ? { style: styles.webSwitch, activeThumbColor: c.white } : { hitSlop: 12 }

  return (
    <>
      {hint && <Text style={ui.hint}>{hint}</Text>}
      <View style={[ui.spread, styles.toggle]}>
        <Text style={[ui.text, ui.grow]}>{label}</Text>
        <Switch {...target} value={checked} accessibilityLabel={name} accessibilityHint={hint} disabled={!web && disabled}
          aria-disabled={disabled} onValueChange={disabled ? undefined : change}
          trackColor={{ true: c.ink, false: c.slate }} ios_backgroundColor={c.slate} />
      </View>
    </>
  )
}

export function Field({ label, hint, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={ui.stack}>
      <Text style={ui.label}>{label}</Text>
      <TextInput accessibilityLabel={label} placeholderTextColor={c.slate} selectionColor={c.rust} {...props}
        style={[styles.input, props.multiline && styles.multiline]} />
      {hint && <Text style={ui.hint}>{hint}</Text>}
    </View>
  )
}

export function Rail({ children }: { children: ReactNode }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} keyboardShouldPersistTaps="handled"
      style={ui.rail} contentContainerStyle={ui.railItems}>
      {children}
    </ScrollView>
  )
}

export function Badge({ label, good }: { label: string; good?: boolean }) {
  return <Text style={[styles.badge, good && styles.good]}>{label}</Text>
}

const styles = StyleSheet.create({
  button: {
    minHeight: 52, paddingHorizontal: 21, paddingVertical: 12, gap: 8, borderRadius: radii.pill,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row'
  },
  small: { minHeight: 44, paddingHorizontal: 15, paddingVertical: 9 },
  dark: { backgroundColor: c.ink, borderColor: c.ink },
  sunny: { backgroundColor: c.sunshine },
  outline: { backgroundColor: c.white, borderWidth: 1, borderColor: c.line },
  soft: { backgroundColor: c.mist },
  danger: { backgroundColor: c.berry },
  glass: { borderColor: '#ffffff70', backgroundColor: '#17131355' },
  circle: {
    width: 44, height: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: c.white,
    borderRadius: 24, borderColor: c.line, borderWidth: 1
  },
  chip: {
    flexDirection: 'row', alignItems: 'center', minHeight: 44, paddingVertical: 7, paddingHorizontal: 15,
    backgroundColor: c.white, borderColor: c.line, borderRadius: 35, borderWidth: 1, gap: 7
  },
  choice: { ...ui.row, minHeight: 52, paddingHorizontal: 12, paddingVertical: 10, borderRadius: radii.control },
  toggle: { minHeight: 44 },
  webSwitch: { width: 54, height: 24, minHeight: 44, paddingHorizontal: 3, justifyContent: 'center' },
  textAction: { minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  link: { ...ui.label, textDecorationLine: 'underline' },
  input: {
    minHeight: 50, paddingVertical: 11, paddingHorizontal: 14, backgroundColor: c.white, color: c.ink,
    borderRadius: radii.control, borderColor: c.line, borderWidth: 1, fontFamily: fonts.body, fontSize: 16
  },
  multiline: { minHeight: 100, textAlignVertical: 'top', lineHeight: 22 },
  badge: {
    ...ui.label, alignSelf: 'flex-start', backgroundColor: c.butter, paddingVertical: 4, paddingHorizontal: 11,
    borderRadius: 20, fontSize: 12, lineHeight: 18
  },
  good: { backgroundColor: c.mint, color: c.pine }
})

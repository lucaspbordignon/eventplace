import { useCallback, useRef, useState, type ComponentRef, type ReactNode } from 'react'
import {
  KeyboardAvoidingView, Modal, Platform, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View,
  type ScrollViewProps
} from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'
import { SafeAreaView } from 'react-native-safe-area-context'
import { router, useFocusEffect } from 'expo-router'
import { ArrowLeft, Bell, Check, CircleAlert, X } from 'lucide-react-native'

import { colors as c, radii } from '@eventplace/brand'
import { useEventplace } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'
import { Button, IconButton } from '@/ui/controls'
import { ui } from '@/ui/theme'

export function back() {
  if (router.canGoBack()) router.back()
  else router.replace('/')
}

export function InboxButton() {
  const { session } = useEventplace()
  const unread = session.notices.some(notice => !notice.read)
  return (
    <IconButton label={unread ? 'Inbox, unread updates' : 'Inbox'} onPress={() => router.push('/inbox')}>
      <Bell color={c.ink} size={20} />
      {unread && <View style={styles.dot} />}
    </IconButton>
  )
}

export function Toolbar({ title, children }: { title?: string; children?: ReactNode }) {
  return (
    <View style={ui.row}>
      <IconButton label="Back" onPress={back}><ArrowLeft size={21} color={c.ink} /></IconButton>
      <Text numberOfLines={1} style={[ui.h4, ui.grow]}>{title}</Text>
      {children}
    </View>
  )
}

function FormScroll(props: ScrollViewProps) {
  const ref = useRef<ComponentRef<typeof ScrollView>>(null)

  function revealInput() {
    const viewport = ref.current?.getNativeScrollRef()
    const input = TextInput.State.currentlyFocusedInput()
    if (!input || !viewport?.contains(input)) return

    const overflow = input.getBoundingClientRect().bottom - viewport.getBoundingClientRect().bottom
    if (overflow > 0) ref.current?.scrollTo({ y: viewport.scrollTop + overflow + 80 })
  }

  return (
    <ScrollView ref={ref} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag"
      onLayout={Platform.OS === 'web' ? undefined : revealInput} {...props} />
  )
}

export function Page({ children, footer }: { children: ReactNode; footer?: ReactNode }) {
  const { refresh, failure } = useEventplace()
  const [loading, setLoading] = useState(false)
  useFocusEffect(useCallback(() => { refresh() }, [refresh]))
  async function pull() {
    setLoading(true)
    await refresh()
    setLoading(false)
  }

  return (
    <SafeAreaView style={ui.shell} edges={['top', 'left', 'right']}>
      <KeyboardAvoidingView style={ui.frame} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <FormScroll contentContainerStyle={ui.page}
          showsVerticalScrollIndicator={false} refreshControl={<RefreshControl refreshing={loading} onRefresh={pull} tintColor={c.rust} />}>
          {Boolean(failure) && <Button small tone="outline" label="Offline · Tap to reconnect" onPress={pull} />}
          {children}
        </FormScroll>
        {footer && <SafeAreaView edges={['bottom']} style={styles.footer}>{footer}</SafeAreaView>}
      </KeyboardAvoidingView>
    </SafeAreaView>
  )
}

export function Empty({ title, text, children }: { title: string; text: string; children?: ReactNode }) {
  return (
    <View style={styles.empty}>
      <Flower size={55} /><Text style={[ui.h3, ui.centered]}>{title}</Text>
      <Text style={[ui.hint, ui.centered]}>{text}</Text>
      {children}
    </View>
  )
}

export function Unavailable() {
  return (
    <Page>
      <Toolbar />
      <Empty title="This plan isn’t available" text="It may be private, or your invitation may have changed.">
        <Button label="Discover events" onPress={() => router.replace('/')} />
      </Empty>
    </Page>
  )
}

export function Toast() {
  const { feedback, clear } = useEventplace()
  if (!feedback) return null
  const Icon = feedback.error ? CircleAlert : Check
  return (
    <Pressable style={[styles.toast, feedback.error && styles.error]} accessibilityRole="alert" accessibilityLiveRegion="polite" onPress={clear}>
      <Icon size={19} color={c.sunshine} />
      <Text style={[ui.label, ui.grow, ui.white]}>{feedback.text}</Text>
      <X size={17} color={c.white} />
    </Pressable>
  )
}

interface SheetProps { title: string; close: () => void; children: ReactNode }

export function Sheet({ title, close, children, showError = true }: SheetProps & { showError?: boolean }) {
  const { feedback } = useEventplace()
  const reducedMotion = useReducedMotion()

  return (
    <Modal visible accessibilityLabel={title} animationType={reducedMotion ? 'none' : 'fade'} transparent onRequestClose={close} statusBarTranslucent>
      <KeyboardAvoidingView behavior="padding" style={styles.overlay}>
        <Pressable accessibilityLabel="Close panel" accessibilityRole="button" onPress={close} style={StyleSheet.absoluteFill} />
        <SafeAreaView style={styles.sheet} edges={['bottom']} accessibilityViewIsModal>
          <View style={[ui.spread, styles.sheetTitle]}>
            <Text style={[ui.h3, ui.grow]}>{title}</Text>
            <IconButton label="Close" onPress={close}><X size={20} color={c.ink} /></IconButton>
          </View>
          <FormScroll contentContainerStyle={styles.sheetBody}>
            {children}
            {showError && feedback?.error && <Text accessibilityRole="alert" style={[ui.hint, ui.danger]}>{feedback.text}</Text>}
          </FormScroll>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  )
}

export function Confirm({ title, label, children, close, confirm, warning }: SheetProps & {
  label: string; confirm: () => void; warning?: string
}) {
  const { pending } = useEventplace()
  return (
    <Sheet title={title} close={close} showError={!warning}>
      <Text style={ui.text}>{children}</Text>
      {Boolean(warning) && <Text accessibilityRole="alert" style={[ui.hint, ui.danger]}>{warning}</Text>}
      <Button label={label} disabled={pending || Boolean(warning)} onPress={confirm} tone="danger" />
      <Button label="Go back" onPress={close} tone="outline" />
    </Sheet>
  )
}

const styles = StyleSheet.create({
  dot: { position: 'absolute', right: 9, top: 8, height: 10, width: 10, borderRadius: 5, backgroundColor: c.poppy, borderWidth: 2, borderColor: c.white },
  empty: { backgroundColor: c.mist, paddingHorizontal: 24, paddingVertical: 42, alignItems: 'center', gap: 16, borderRadius: radii.card },
  footer: { paddingHorizontal: 20, paddingTop: 12, paddingBottom: 12, borderTopWidth: 1, borderColor: c.line, backgroundColor: c.paper, gap: 10 },
  toast: {
    ...ui.row, position: 'absolute', bottom: 110, left: 20, right: 20, maxWidth: 540, alignSelf: 'center',
    backgroundColor: c.ink, borderRadius: radii.card, minHeight: 56, padding: 16, zIndex: 10
  },
  error: { backgroundColor: c.berry },
  overlay: { backgroundColor: '#1717136b', justifyContent: 'flex-end', flex: 1 },
  sheet: { maxHeight: '89%', width: '100%', maxWidth: 620, alignSelf: 'center', backgroundColor: c.paper, borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  sheetTitle: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 10 },
  sheetBody: { padding: 20, paddingBottom: 28, gap: 16 }
})

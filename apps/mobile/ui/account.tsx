import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { ActivityIndicator, AppState, Text, View } from 'react-native'
import AsyncStorage from '@react-native-async-storage/async-storage'
import { router } from 'expo-router'

import { colors } from '@eventplace/brand'
import { demoVisitors, type Portrait } from '@eventplace/core'
import { EventplaceProvider, useEventplace } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'
import { Button } from '@/ui/controls'
import { ReportForm } from '@/ui/discussion'
import { Toast } from '@/ui/frame'
import { baseUrl, ui } from '@/ui/theme'

const Account = createContext<(actor: Portrait) => void>(() => {})
const key = 'eventplace:demo-guest'
export const useSwitchGuest = () => useContext(Account)

export function Waiting({ message, retry }: { message?: string; retry?: () => void }) {
  return (
    <View style={[ui.shell, ui.center]}>
      <Flower size={70} />
      {message ? (
        <>
          <Text style={[ui.text, ui.centered]}>{message}</Text>
          {retry && <Button label="Try again" onPress={retry} />}
        </>
      ) : <ActivityIndicator accessibilityLabel="Loading Eventplace" color={colors.rust} />}
    </View>
  )
}

function ForegroundSync() {
  const { refresh } = useEventplace()
  useEffect(() => {
    const listener = AppState.addEventListener('change', status => {
      if (status === 'active') refresh()
    })
    return () => listener.remove()
  }, [refresh])

  return null
}

export function GuestSession({ children }: { children: ReactNode }) {
  const [actor, setActor] = useState<Portrait>()
  useEffect(() => {
    AsyncStorage.getItem(key).then(saved => {
      setActor(demoVisitors.find(id => id === saved) || demoVisitors[0])
    }).catch(() => setActor(demoVisitors[0]))
  }, [])
  function change(id: Portrait) {
    AsyncStorage.setItem(key, id).catch(() => {})
    router.replace('/plans')
    setActor(id)
  }
  if (!actor) return <Waiting />

  return (
    <Account.Provider value={change}>
      <EventplaceProvider key={actor} actor={actor} baseUrl={baseUrl} ReportForm={ReportForm}
        fallback={(message, retry) => <Waiting message={message} retry={retry} />}>
        <ForegroundSync />
        {children}
        <Toast />
      </EventplaceProvider>
    </Account.Provider>
  )
}

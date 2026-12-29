import { useLocalSearchParams } from 'expo-router'

import { editorSource } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { EventEditor } from '@/ui/editor'
import { Unavailable } from '@/ui/frame'

export default function Create() {
  const { session } = useEventplace()
  const { edit, meet, duplicate } = useLocalSearchParams<{ edit?: string; meet?: string; duplicate?: string }>()
  const source = editorSource(session, { edit, meet, duplicate })
  if (!source) return <Unavailable />

  return <EventEditor key={[edit, meet, duplicate].join(':')} {...source} />
}

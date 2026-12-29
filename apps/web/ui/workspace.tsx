import { cookies } from 'next/headers'
import type { ReactNode } from 'react'

import { openWorkspace } from '@/server/store'
import { Client } from '@/ui/client'

export async function Workspace({ mode, children }: {
  mode: 'visitor' | 'studio' | 'admin'; children: ReactNode
}) {
  const jar = await cookies()
  const workspace = openWorkspace(mode, jar.get(`ep-${mode}`)?.value)

  return <Client {...workspace}>{children}</Client>
}

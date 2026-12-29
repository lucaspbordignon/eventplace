import type { ReactNode } from 'react'

import { StudioBar } from '@/ui/studio-bar'
import { Workspace } from '@/ui/workspace'

import './studio.css'

export const metadata = { title: 'Host studio' }

export default function StudioLayout({ children }: { children: ReactNode }) {
  return (
    <Workspace mode="studio">
      <StudioBar />
      <main className="page studio-page">{children}</main>
    </Workspace>
  )
}

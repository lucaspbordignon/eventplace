import type { ReactNode } from 'react'

import { VisitorContent } from '@/ui/client'
import { Navigation } from '@/ui/navigation'
import { Workspace } from '@/ui/workspace'

import './visitor.css'

export default function VisitorLayout({ children }: { children: ReactNode }) {
  return (
    <Workspace mode="visitor">
      <Navigation />
      <main className="page"><VisitorContent>{children}</VisitorContent></main>
    </Workspace>
  )
}

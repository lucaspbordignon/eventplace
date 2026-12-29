'use client'

import { useEffect, useRef, type ReactNode } from 'react'
import { usePathname } from 'next/navigation'

import { eventPath, type Session } from '@eventplace/core'
import { EventplaceProvider, useEventplace } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'
import { FeedbackToast } from '@/ui/common'
import { ReportForm } from '@/ui/social'

export function switchProfile(mode: 'visitor' | 'studio', id: string, path: string) {
  document.cookie = `ep-${mode}=${encodeURIComponent(id)}; Path=/; SameSite=Strict; Max-Age=2592000`
  window.location.assign(path)
}

function SyncOnVisit() {
  const { refresh, failure } = useEventplace()
  const path = usePathname()
  const previousPath = useRef(path)
  useEffect(() => {
    if (path !== previousPath.current) refresh()
    previousPath.current = path
    window.addEventListener('focus', refresh)
    window.addEventListener('online', refresh)
    window.addEventListener('offline', refresh)
    return () => {
      window.removeEventListener('focus', refresh)
      window.removeEventListener('online', refresh)
      window.removeEventListener('offline', refresh)
    }
  }, [path, refresh])
  if (!failure) return null

  return (
    <div className="connection-banner row" role="status">
      <span>Can’t sync. Details may have changed.</span>
      <button className="link-btn" onClick={refresh}>Reconnect</button>
    </div>
  )
}

export function VisitorContent({ children }: { children: ReactNode }) {
  const { session, failure } = useEventplace()
  const path = usePathname()
  if (session.sequence || path === '/' || path.startsWith('/host/')) return children
  if (session.events.some(event => eventPath(event.id) === path)) return children

  return (
    <div className="empty" role="status">
      <Flower size={54} />
      <p>{failure ? 'Reconnect to see your plans.' : 'Checking your plans…'}</p>
    </div>
  )
}

function loadingWorkspace(failure: string, refresh: () => void) {
  return (
    <main className="page page-body">
      <div className="empty" role="status">
        <Flower size={54} />
        <p>{failure || 'Opening your workspace…'}</p>
        {failure && <button className="btn" onClick={refresh}>Reconnect</button>}
      </div>
    </main>
  )
}

export function Client({ actor, initial, children }: { actor: string; initial?: Session; children: ReactNode }) {
  return (
    <EventplaceProvider key={actor} actor={actor} baseUrl="" initial={initial} fallback={loadingWorkspace} ReportForm={ReportForm}>
      <SyncOnVisit />
      {children}
      <FeedbackToast />
    </EventplaceProvider>
  )
}

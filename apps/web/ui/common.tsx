'use client'

import { useId, useLayoutEffect, useRef, type ReactNode } from 'react'
import Link from 'next/link'
import { ArrowLeft, ArrowUpRight, Check, CircleAlert, X } from 'lucide-react'

import { photo, profilePath, type Profile } from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'

export function Avatar({ profile, size = '' }: { profile: Profile; size?: 'big' | 'tiny' | '' }) {
  return <img className={`avatar ${size}`} alt="" src={photo(profile.avatar, true)} />
}

export function HostLinks({ hosts }: { hosts: Profile[] }) {
  if (!hosts.length) return null

  return (
    <div className="categories host-links" role="group" aria-label="Hosts">
      <strong className="caption muted">Hosts</strong>
      {hosts.map(host => (
        <Link key={host.id} className="chip" href={profilePath(host.id)}>
          <Avatar profile={host} size="tiny" /><span className="ellipsis">{host.name}</span><ArrowUpRight size={15} />
        </Link>
      ))}
    </div>
  )
}

export function BackLink({ href = '/', children = 'Discover' }: { href?: string; children?: ReactNode }) {
  return <Link href={href} className="line back-link"><ArrowLeft size={17} />{children}</Link>
}

export function Empty({ title, text, children, heading: Heading = 'h2' }: {
  title: string; text: string; children?: ReactNode; heading?: 'h1' | 'h2'
}) {
  return (
    <section className="empty">
      <Flower size={54} /><Heading className="subheading">{title}</Heading><p className="muted">{text}</p>{children}
    </section>
  )
}

export interface PanelProps { title: string; close: () => void; children: ReactNode }

export function Sheet({ title, close, children, showError = true }: PanelProps & { showError?: boolean }) {
  const { feedback } = useEventplace()
  const ref = useRef<HTMLDialogElement>(null)
  const label = useId()
  useLayoutEffect(() => {
    const dialog = ref.current!
    dialog.showModal()
    return () => dialog.close()
  }, [])

  return (
    <dialog className="sheet" ref={ref} aria-labelledby={label} onCancel={close} onClick={e => {
      if (e.target === ref.current) close()
    }}>
      <div className="sheet-content column">
        <div className="spread">
          <h2 id={label}>{title}</h2>
          <button type="button" className="icon-btn soft" aria-label="Close" onClick={close}><X size={19} /></button>
        </div>
        {children}
        {showError && feedback?.error && <p role="alert" className="sheet-error">{feedback.text}</p>}
      </div>
    </dialog>
  )
}

export function Confirm({ title, children, close, confirm, label, destructive = false, warning }: PanelProps & {
  confirm: () => void; label: string; destructive?: boolean; warning?: string
}) {
  const { pending } = useEventplace()
  return (
    <Sheet title={title} close={close} showError={!warning}>
      <div>{children}</div>
      {warning && <p className="sheet-error" role="alert">{warning}</p>}
      <div className="row wrap">
        <button className="btn secondary grow" onClick={close}>Go back</button>
        <button className={`btn grow ${destructive ? 'danger' : ''}`} onClick={confirm} disabled={pending || Boolean(warning)}>{label}</button>
      </div>
    </Sheet>
  )
}

export function Switch({ checked, onChange, children, disabled, hint }: {
  checked: boolean; onChange: (on: boolean) => void; children: ReactNode; disabled?: boolean; hint?: string
}) {
  const description = useId()

  return (
    <>
      {hint && <p id={description} className="hint">{hint}</p>}
      <label className="switch">
        <span>{children}</span>
        <input type="checkbox" checked={checked} aria-describedby={hint ? description : undefined}
          aria-disabled={disabled} onChange={e => !disabled && onChange(e.target.checked)} />
      </label>
    </>
  )
}

export function FeedbackToast() {
  const { feedback, clear } = useEventplace()
  if (!feedback) return null
  const Icon = feedback.error ? CircleAlert : Check
  return (
    <div role="status" className={`feedback row ${feedback.error ? 'error' : ''}`}>
      <Icon size={19} /><span>{feedback.text}</span>
      <button className="icon-btn" aria-label="Dismiss message" onClick={clear}><X size={17} /></button>
    </div>
  )
}

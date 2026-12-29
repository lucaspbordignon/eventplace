'use client'

import { useState } from 'react'
import { Eye, LockKeyhole, Pencil } from 'lucide-react'

import { guestListAudiences, type Listing } from '@eventplace/core'
import { useListSettings, type GuestListField } from '@eventplace/core/client'

import { Sheet } from '@/ui/common'

export function ListAudience({ field }: { field: GuestListField }) {
  return (
    <div className="stack">
      <strong>Who can see guest names?</strong>
      <div className="row wrap" role="group" aria-label="Guest list visibility">
        {field.options.map(({ value, label }) => (
          <button type="button" key={value} className="chip" aria-pressed={field.selected === value}
            onClick={() => field.choose(value)}>{label}</button>
        ))}
      </div>
      <p className="hint">{field.hint}</p>
      {field.warning && <p className="caption warning" role="status">{field.warning}</p>}
    </div>
  )
}

function ListSettings({ event, close }: { event: Listing; close: () => void }) {
  const { list, warning, disabled, save } = useListSettings(event, close)

  return (
    <Sheet title="Guest list visibility" close={close} showError={!warning}>
      <ListAudience field={list} />
      {warning && <p role="alert" className="sheet-error">{warning}</p>}
      <button type="button" className="btn" disabled={disabled} onClick={save}>Save visibility</button>
    </Sheet>
  )
}

export function ListSettingsButton({ event }: { event: Listing }) {
  const [open, show] = useState(false)
  const audience = event.guestListAudience || 'host'
  const Icon = audience === 'host' ? LockKeyhole : Eye

  return (
    <>
      <button type="button" className="row choice soft" onClick={() => show(true)} aria-haspopup="dialog">
        <Icon size={19} /><span className="grow">Who’s going: {guestListAudiences[audience]}</span><Pencil size={16} />
      </button>
      {open && <ListSettings event={event} close={() => show(false)} />}
    </>
  )
}

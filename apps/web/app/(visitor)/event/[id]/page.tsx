import type { Metadata } from 'next'

import { displayDate } from '@eventplace/core'

import { linkMetadata } from '@/server/links'
import { publicListing } from '@/server/store'
import { EventPage } from '@/ui/event-detail'

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const event = publicListing((await params).id)
  if (event?.state !== 'published') return { title: 'Event invitation' }
  const description = `${displayDate(event.start)} · ${event.venue}, ${event.city}`

  return linkMetadata(event.title, description, `/api/card/${event.id}`)
}

export default async function Event({ params }: { params: Promise<{ id: string }> }) {
  return <EventPage id={(await params).id} />
}

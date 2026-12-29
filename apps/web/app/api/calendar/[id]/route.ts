import { calendarFile } from '@eventplace/core'

import { publicListing } from '@/server/store'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const event = publicListing(id)
  if (!event) return new Response('Unavailable', { status: 404 })

  return new Response(calendarFile(event), {
    headers: {
      'Content-Type': 'text/calendar; charset=utf-8',
      'Content-Disposition': `attachment; filename="eventplace-${event.id}.ics"`,
      'Cache-Control': 'no-store'
    }
  })
}

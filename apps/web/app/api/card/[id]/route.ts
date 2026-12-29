import { invitation } from '@/server/invitation'
import { publicListing } from '@/server/store'

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const event = publicListing((await params).id)
  if (event?.state !== 'published') return new Response('Unavailable', { status: 404 })

  return new Response(new Uint8Array(await invitation(event)), {
    headers: {
      'Content-Type': 'image/png', 'Cache-Control': 'no-store',
      'Content-Disposition': `inline; filename="eventplace-${event.id}.png"`
    }
  })
}

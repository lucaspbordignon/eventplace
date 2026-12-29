import { EventPage } from '@/ui/event-detail'

export default async function Manage({ params }: { params: Promise<{ id: string }> }) {
  return <EventPage id={(await params).id} manage />
}

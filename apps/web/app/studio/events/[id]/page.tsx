import { StudioEvent } from '@/ui/studio'

export default async function Manage({ params }: { params: Promise<{ id: string }> }) {
  return <StudioEvent id={(await params).id} />
}

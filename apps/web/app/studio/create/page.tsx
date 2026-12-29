import { CreateEditor } from '@/ui/editor'

export default async function Create({ searchParams }: { searchParams: Promise<{ duplicate?: string }> }) {
  return <CreateEditor duplicate={(await searchParams).duplicate} />
}

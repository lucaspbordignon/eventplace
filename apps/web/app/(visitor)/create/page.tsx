import { CreateEditor } from '@/ui/editor'

export const metadata = { title: 'Create event' }

export default async function Create({ searchParams }: { searchParams: Promise<{ meet?: string; duplicate?: string }> }) {
  const { meet, duplicate } = await searchParams
  return <CreateEditor meet={meet} duplicate={duplicate} />
}

import type { Metadata } from 'next'

import { photo } from '@eventplace/core'

import { linkMetadata } from '@/server/links'
import { publicHost } from '@/server/store'
import { PublicHost } from '@/ui/profile'

interface Props { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const host = publicHost((await params).id)
  if (!host) return { title: 'Host profile' }

  const description = host.bio || `Discover public events with ${host.name} in ${host.city}.`
  return linkMetadata(host.name, description, photo(host.avatar))
}

export default async function Host({ params }: Props) {
  return <PublicHost id={(await params).id} />
}

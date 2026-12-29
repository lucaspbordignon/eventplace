import type { Metadata } from 'next'
import { headers } from 'next/headers'

export const localOrigin = /^https?:\/\/(?:localhost|127\.0\.0\.1|10\.0\.2\.2|\[::1\])(?::\d+)?$/

export async function linkMetadata(title: string, description: string, image: string): Promise<Metadata> {
  const origin = `http://${(await headers()).get('host')}`
  const base = localOrigin.test(origin) ? origin : 'http://127.0.0.1:3000'

  return { title, description, openGraph: { title, description, images: [base + image] } }
}

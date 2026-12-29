import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import '@fontsource-variable/bricolage-grotesque'
import '@fontsource-variable/dm-sans'
import '@eventplace/brand/tokens.css'
import './base.css'
import './hosting.css'

export const metadata: Metadata = {
  title: { default: 'Eventplace · Discover events near you', template: '%s · Eventplace' },
  description: 'Find a plan you love. Show up. Find your people.',
  icons: { icon: '/mark.svg' },
  robots: { index: false, follow: false }
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}

import Link from 'next/link'
import { ArrowUpRight } from 'lucide-react'

import { Logo } from '@/ui/brand'
import { ReviewDesk } from '@/ui/review'
import { Workspace } from '@/ui/workspace'

export const metadata = { title: 'Safety review' }

export default function Admin() {
  return (
    <Workspace mode="admin">
      <header className="page spread review-top">
        <div className="row"><Logo /><span className="badge butter">Review team</span></div>
        <Link className="btn secondary compact" href="/">Discover <ArrowUpRight size={17} /></Link>
      </header>
      <main className="page"><ReviewDesk /></main>
    </Workspace>
  )
}

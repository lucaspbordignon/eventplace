'use client'

import { useDiscover } from '@eventplace/core/client'

import { CardGrid } from '@/ui/cards'
import { Empty, HostLinks } from '@/ui/common'
import { BrowseControls } from '@/ui/filters'
import { Spotlight } from '@/ui/spotlight'

export default function Discover() {
  const { filters, change, reset, spotlight, cards, filtered, hosts, summary, empty } = useDiscover()
  const featured = spotlight.events.length > 0
  return (
    <div className="discovery">
      <Spotlight {...spotlight} />
      <BrowseControls filters={filters} change={change} heading={featured ? 'h2' : 'h1'} />
      <HostLinks hosts={hosts} />
      {filtered && (
        <div className="spread list-info">
          <strong aria-live="polite">{summary}</strong>
          <button className="link-btn" onClick={reset}>Clear all</button>
        </div>
      )}
      {cards.length > 0 && <CardGrid events={cards} heading={featured ? 'h3' : 'h2'} />}
      {!cards.length && !featured && (
        <Empty {...empty}>
          <button className="btn" onClick={reset}>Clear filters</button>
        </Empty>
      )}
    </div>
  )
}

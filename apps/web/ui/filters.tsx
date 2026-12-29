'use client'

import { useState } from 'react'
import { CalendarDays, Check, ChevronDown, MapPin, Search, SlidersHorizontal, X } from 'lucide-react'

import { doodles } from '@eventplace/brand'
import {
  categories, cities, dateOptions, discover, filterCount, matchingDates, periodLabel, resetPreferences, timeOptions, type Filters
} from '@eventplace/core'
import { useEventplace } from '@eventplace/core/client'

import { CategoryIcon } from '@/ui/brand'
import { Sheet, Switch } from '@/ui/common'

interface Props {
  filters: Filters
  change: (filters: Partial<Filters>) => void
}
type Panel = 'date' | 'city' | 'filters'

function SearchField({ filters, change }: Props) {
  return (
    <div className="query line">
      <Search size={18} aria-hidden />
      <input type="search" aria-label="Search events or hosts" placeholder="Events or hosts" value={filters.query}
        onChange={e => change({ query: e.target.value })} />
      {filters.query && <button className="clear-query" aria-label="Clear search" onClick={() => change({ query: '' })}><X size={17} /></button>}
    </div>
  )
}

function FilterPanel({ filters, change, close }: Props & { close: () => void }) {
  const { session } = useEventplace()
  const [draft, set] = useState(filters)
  const count = discover(session, draft).length
  return (
    <Sheet title="Filters" close={close}>
      <div className="stack">
        <strong>Time of day</strong>
        <div className="row wrap">
          {timeOptions.map(hour => (
            <button className="chip" key={hour} aria-pressed={draft.hour === hour} onClick={() => set({ ...draft, hour })}>{hour}</button>
          ))}
        </div>
      </div>
      <Switch checked={draft.free} onChange={free => set({ ...draft, free })}>Free events only</Switch>
      <Switch checked={draft.solo} onChange={solo => set({ ...draft, solo })}>Easy to join solo</Switch>
      <Switch checked={draft.available} onChange={available => set({ ...draft, available })}>Spots available</Switch>
      <div className="spread">
        <button className="link-btn" onClick={() => set(resetPreferences(draft))}>Reset filters</button>
        <button className="btn" onClick={() => { change(draft); close() }}>Show {count} {count === 1 ? 'event' : 'events'}</button>
      </div>
    </Sheet>
  )
}

function DateChoices({ filters, change }: Props) {
  const { session } = useEventplace()
  const dates = matchingDates(session, filters)
  if (!dates.length) return null

  return (
    <div className="stack">
      <h3 className="subheading">Dates with matches</h3>
      <div className="date-choices">
        {dates.map(({ day, label, selected }) => (
          <button key={day} className="chip" aria-pressed={selected} onClick={() => change({ period: { day } })}>{label}</button>
        ))}
      </div>
    </div>
  )
}

function Picker({ panel, filters, change, close }: Props & { panel: Panel; close: () => void }) {
  if (panel === 'filters') return <FilterPanel filters={filters} change={change} close={close} />
  const location = panel === 'city'
  const options = location ? cities : dateOptions
  function apply(next: Partial<Filters>) {
    change(next)
    close()
  }

  return (
    <Sheet title={location ? 'Explore a city' : 'When are you free?'} close={close}>
      <div className="choices">
        {options.map(option => (
          <button className="choice row" key={option}
            onClick={() => apply(location ? { city: option as Filters['city'] } : { period: option as Filters['period'] })}>
            {location ? <MapPin size={18} /> : <CalendarDays size={18} />}
            <span className="grow">{option}</span>
            {(location ? filters.city : filters.period) === option && <Check size={19} />}
          </button>
        ))}
      </div>
      {!location && <DateChoices filters={filters} change={apply} />}
    </Sheet>
  )
}

function Categories({ filters, change }: Props) {
  return (
    <div className="categories" role="group" aria-label="Event categories">
      {(['All', ...categories] as const).map(name => (
        <button key={name} className="chip" aria-pressed={filters.category === name} onClick={() => change({ category: name })}>
          <CategoryIcon name={name} />{name === 'All' ? 'For you' : name}
        </button>
      ))}
    </div>
  )
}

export function BrowseControls({ heading: Heading, ...props }: Props & { heading: 'h1' | 'h2' }) {
  const [panel, setPanel] = useState<Panel>()
  const { filters } = props
  const count = filterCount(filters)

  return (
    <section className="browse-controls" aria-label="Find events">
      <div className="spread filter-bar">
        <Heading className="location-heading">Explore{' '}
          <button onClick={() => setPanel('city')} aria-label={`Choose city, ${filters.city}`}>
            <span>{filters.city}<svg aria-hidden viewBox="0 0 106 14" preserveAspectRatio="none"><path fill="currentColor" d={doodles.underline} /></svg></span>
            <ChevronDown size={26} strokeWidth={2.6} />
          </button>
        </Heading>
        <div className="row search-tools">
          <SearchField {...props} />
          <button className="chip date-filter" onClick={() => setPanel('date')}>
            <CalendarDays size={17} />{periodLabel(filters.period)}<ChevronDown size={15} />
          </button>
          <button className="chip" aria-label={`Filters${count ? `, ${count} selected` : ''}`} onClick={() => setPanel('filters')}>
            <SlidersHorizontal size={17} /> <span className="filter-word">Filters</span>{count > 0 && <b>{count}</b>}
          </button>
        </div>
      </div>
      <Categories {...props} />
      {panel && <Picker {...props} panel={panel} close={() => setPanel(undefined)} />}
    </section>
  )
}

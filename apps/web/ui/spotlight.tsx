'use client'

import Link from 'next/link'
import { ArrowLeft, ArrowRight, ArrowUpRight, CalendarDays, MapPin, Zap } from 'lucide-react'

import { colors, doodles } from '@eventplace/brand'
import { displayDate, eventPath, photo } from '@eventplace/core'
import type { SpotlightProps } from '@eventplace/core/client'

import { Flower } from '@/ui/brand'
import { Save } from '@/ui/cards'

function Sticker() {
  return (
    <div className="sticker" aria-hidden>
      <Flower fill={colors.sunshine} size={100} />
      <svg width="32" height="32" viewBox="0 0 24 24"><path fill="white" d={doodles.sparkle} /></svg>
      <svg width="18" height="18" viewBox="0 0 24 24"><path fill="white" d={doodles.sparkle} /></svg>
    </div>
  )
}

function CarouselButtons({ count, index, go }: { count: number; index: number; go: (index: number) => void }) {
  return (
    <div className="carousel-buttons row">
      <div className="steps line" role="img" aria-label={`Featured event ${index + 1} of ${count}`}>
        {Array.from({ length: count }, (_, i) => <span key={i} className={i === index ? 'current' : ''} />)}
      </div>
      <button className="icon-btn glass" aria-label="Previous featured event" onClick={() => go((index + count - 1) % count)}>
        <ArrowLeft size={20} />
      </button>
      <button className="icon-btn glass" aria-label="Next featured event" onClick={() => go((index + 1) % count)}>
        <ArrowRight size={20} />
      </button>
    </div>
  )
}

export function Spotlight({ events, index, go }: SpotlightProps) {
  if (!events.length) return null
  const event = events[index]

  return (
    <section className="spotlight" aria-label="Featured events">
      <img className="spotlight-image" key={event.id} src={photo(event.cover)} alt="" fetchPriority="high" />
      <Sticker />
      <div className="spotlight-info" aria-live="polite" key={`info-${event.id}`}>
        <span className="line spotlight-kicker"><Zap size={16} fill="currentColor" />Spotlight</span>
        <h1><Link href={eventPath(event.id)}>{event.title}</Link></h1>
        <div className="spotlight-meta">
          <span className="line"><CalendarDays size={18} />{displayDate(event.start)}</span>
          <span className="line"><MapPin size={18} />{event.venue}</span>
        </div>
        <div className="row spotlight-actions">
          <Link href={eventPath(event.id)} className="btn sunny">View event <ArrowUpRight size={19} /></Link>
          <Save variant="glass" event={event} />
        </div>
      </div>
      {events.length > 1 && <CarouselButtons count={events.length} index={index} go={go} />}
    </section>
  )
}

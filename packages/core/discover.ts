import type { Category, City, EventInput, Library, Listing, Member, Session } from './catalog'
import { addDays, dayOf, displayDay, hasEnded, timeOf, weekday } from './time'

export const dateOptions = ['Any date', 'Today', 'Tomorrow', 'This weekend', 'Next 7 days'] as const
export const timeOptions = ['Any time', 'Morning', 'Afternoon', 'Evening'] as const
export type Period = typeof dateOptions[number] | { day: string }
export type TimeOfDay = typeof timeOptions[number]

export interface Filters {
  query: string
  city: City
  category: Category | 'All'
  period: Period
  hour: TimeOfDay
  solo: boolean
  free: boolean
  available: boolean
}

export const freshFilters = (city: City): Filters => ({
  city, query: '', category: 'All', period: 'Any date', hour: 'Any time',
  free: false, solo: false, available: false
})

export function filterCount(filters: Filters) {
  return [filters.free, filters.solo, filters.available, filters.hour !== 'Any time'].filter(Boolean).length
}

export function resetPreferences({ city, query, category, period }: Filters): Filters {
  return { ...freshFilters(city), query, category, period }
}

export const periodLabel = (period: Period) => typeof period === 'string' ? period : displayDay(period.day)

export function matchesPeriod(start: string, period: Period, now: string) {
  const day = dayOf(start)
  if (typeof period === 'object') return day === period.day
  if (period === 'Today') return day === dayOf(now)
  if (period === 'Tomorrow') return day === dayOf(addDays(now, 1))
  if (period === 'Next 7 days') return day < dayOf(addDays(now, 7))
  if (period === 'This weekend') {
    const sunday = addDays(now, (7 - weekday(now)) % 7)
    return day >= dayOf(addDays(sunday, -1)) && day <= dayOf(sunday)
  }

  return true
}

export function periodOfDay(start: string) {
  const time = timeOf(start)
  if (time < '12:00') return 'Morning'
  if (time < '17:00') return 'Afternoon'
  return 'Evening'
}

function fitsPreferences(event: Listing, filters: Filters) {
  if (filters.free && event.price > 0) return false
  if (filters.solo && !event.solo) return false
  if (filters.available && event.full) return false
  return true
}

function matchesFilters(event: Listing, filters: Filters, now: string) {
  if (event.city !== filters.city) return false
  if (filters.category !== 'All' && event.category !== filters.category) return false
  if (!fitsPreferences(event, filters)) return false
  if (filters.hour !== 'Any time' && filters.hour !== periodOfDay(event.start)) return false

  return matchesPeriod(event.start, filters.period, now)
}

const normalize = (text: string) => text.normalize('NFKD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export function matchesSearch(fields: string[], query: string) {
  const text = normalize(fields.join(' '))

  return normalize(query.trim()).split(/\s+/).every(token => text.includes(token))
}

export function discoverable(event: Listing, { now }: Session) {
  return event.privacy === 'public' && event.state === 'published' && event.start > now && !event.interactionPaused
}

export function chronology(a: EventInput, b: EventInput) {
  return a.start.localeCompare(b.start)
}

function affinity(event: Listing, me: Member) {
  const interest = me.interests.includes(event.category) ? 3 : 0
  const follow = me.following.includes(event.hostId) ? 2 : 0
  return interest + follow - (event.full ? 6 : 0)
}

export function discover(session: Session, filters: Filters) {
  const matches = session.events.filter(event => {
    if (!discoverable(event, session)) return false
    if (!matchesFilters(event, filters, session.now)) return false

    const host = session.profiles[event.hostId]
    return matchesSearch([event.title, event.venue, event.description, event.category, host.name], filters.query)
  })

  return matches.sort((a, b) => affinity(b, session.me) - affinity(a, session.me) || chronology(a, b))
}

export function matchingDates(session: Session, filters: Filters) {
  const matches = discover(session, { ...filters, period: 'Any date' })
  const dates = new Set(matches.map(event => dayOf(event.start)))
  const selected = typeof filters.period === 'object' ? filters.period.day : ''

  return Array.from(dates).sort().map(day => ({
    day, label: displayDay(day, 'date'), selected: day === selected
  }))
}

export function recommend(session: Session, event: Listing) {
  const matches = discover(session, freshFilters(event.city))
    .filter(item => dayOf(item.start) !== dayOf(event.start) && !item.full && item.status === 'none' && item.hostId !== session.me.id)
  const similar = matches.filter(item => item.category === event.category)
  const alternatives = similar.filter(item => item.hostId !== event.hostId)
  const ordered = [...alternatives, ...similar, ...matches]
  const hosts = new Map<string, Listing>()

  for (const item of ordered) {
    if (!hosts.has(item.hostId)) hosts.set(item.hostId, item)
  }

  return Array.from(hosts.values()).slice(0, 4)
}

export function collection(session: Session, tab: Library) {
  const { me, now } = session
  const selectors: Record<Library, (event: Listing) => boolean> = {
    plans: event => ['going', 'invited', 'waiting', 'pending'].includes(event.status) && !hasEnded(event, now),
    past: event => event.status === 'going' && event.state === 'published' && hasEnded(event, now),
    hosting: event => event.hostId === me.id,
    saved: event => me.saved.includes(event.id),
    following: event => me.following.includes(event.hostId) && discoverable(event, session)
  }
  const result = session.events.filter(selectors[tab]).sort(chronology)
  return tab === 'past' ? result.reverse() : result
}

export const companies = (session: Session) =>
  Object.values(session.profiles).filter(profile => profile.kind === 'company')

export const followedHosts = ({ me, profiles }: Session) => me.following.map(id => profiles[id])

export function followedAnnouncements(session: Session) {
  return followedHosts(session)
    .map(host => ({ host, note: session.announcements[host.id] }))
    .filter(item => Boolean(item.note))
    .sort((a, b) => b.note.at.localeCompare(a.note.at))
}

function matchingHosts(session: Session, { query, city }: Filters, results: Listing[], constrained: boolean) {
  if (query.trim().length < 2) return []
  const organizers = new Set(results.map(event => event.hostId))

  return companies(session).filter(host => {
    if (host.interactionPaused) return false
    if (organizers.has(host.id)) return true

    return !constrained && host.city === city && matchesSearch([host.name, host.bio], query)
  })
}

export function browse(session: Session, filters: Filters, featuredId = '') {
  const results = discover(session, filters)
  const constrained = filterCount(filters) > 0 || filters.category !== 'All' || filters.period !== 'Any date'
  const filtered = constrained || filters.query.trim().length > 0
  const hosts = matchingHosts(session, filters, results, constrained)
  const highlights = filtered ? [] : session.events.filter(event => event.featured && !event.full && results.includes(event))
  const spotlight = highlights.length ? highlights : results.slice(0, filtered ? 0 : 1)
  const index = Math.max(0, spotlight.findIndex(event => event.id === featuredId))
  const cards = results.filter(event => event.id !== spotlight[index]?.id)

  return { cards, spotlight, index, results, filtered, hosts }
}

export function newEvent(now: string, city: City): EventInput {
  return {
    title: '', description: '', start: `${dayOf(addDays(now, 1))}T18:00`, duration: 120,
    venue: '', city, category: 'Social', cover: 'cheers', price: 0, capacity: 24, solo: true, privacy: 'public',
    guestListAudience: 'host'
  }
}

export function editableEvent(event: EventInput): EventInput {
  const { title, description, start, duration, venue, city, category, cover, price, capacity, solo, privacy } = event

  return { title, description, start, duration, venue, city, category, cover, price, capacity, solo, privacy,
    guestListAudience: event.guestListAudience || 'host' }
}

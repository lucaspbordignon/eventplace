import { categoryArt } from '@eventplace/brand'
import type { Cover, Portrait } from './photos'

export const cities = ['Lisbon', 'Porto', 'Cascais'] as const
export type City = typeof cities[number]
export type Category = keyof typeof categoryArt
export const categories = Object.keys(categoryArt) as Category[]

export const people = {
  maya: 'Maya Costa', leo: 'Leo Alves', nia: 'Nia Ramos', rosa: 'Rosa Serra',
  theo: 'Theo Reis', ines: 'Inês Pinto', alex: 'Alex Garcia', eva: 'Eva Silva'
} satisfies Record<Portrait, string>

export const demoVisitors: Portrait[] = ['maya', 'leo', 'nia']
export const defaultHost = 'afterglow'
export const moderator = 'team'
export const guestListAudiences = {
  host: 'Host only', confirmed: 'Confirmed guests', everyone: 'Everyone on Eventplace'
} as const
export type GuestListAudience = keyof typeof guestListAudiences
export const guestListKeys = Object.keys(guestListAudiences) as GuestListAudience[]
export const reportReasons = [
  'Wrong details or spam', 'Impersonation or scam', 'Harassment', 'Private information', 'Immediate safety concern'
] as const

export interface Profile {
  id: string
  name: string
  avatar: Cover | Portrait
  bio: string
  city: City
  kind: 'person' | 'company' | 'team'
  interactionPaused?: boolean
}

export interface Member extends Profile {
  profileRevision?: number
  interestsRevision?: number
  blockRevisions?: Record<string, number>
  interests: Category[]
  saved: string[]
  following: string[]
  blocked: string[]
}

export interface EventInput {
  title: string
  description: string
  start: string
  duration: number
  venue: string
  city: City
  category: Category
  cover: Cover
  price: number
  capacity: number
  solo: boolean
  privacy: 'public' | 'private'
  guestListAudience?: GuestListAudience
}

export type ResponseStatus = 'going' | 'waiting' | 'pending' | 'invited' | 'removed' | 'declined' | 'none'
export type Lifecycle = 'draft' | 'published' | 'cancelled'

export interface Guest {
  id: string
  status: ResponseStatus
  responseRevision?: number
  checkedIn: boolean
}

export interface Post {
  id: string
  author: string
  body: string
  at: string
  kind: 'update' | 'comment'
}

export interface Listing extends EventInput {
  id: string
  hostId: string
  sourceId?: string
  revision: number
  state: Lifecycle
  locked: boolean
  featured: boolean
  guests: Guest[]
  goingList?: { ids: string[]; sharingRevision?: number }
  posts: Post[]
  status: ResponseStatus
  responseRevision?: number
  full: boolean
  interactionPaused: boolean
  canReadThread: boolean
  checkedIn: boolean
  attendance?: 'yes' | 'no'
}

export interface Notice {
  id: string
  eventId?: string
  title: string
  at: string
  read: boolean
  kind?: 'access-ended' | 'invitation'
}

export interface CompanyPostTarget {
  profileId: string
  postId: string
  kind: 'announcement' | 'question'
}

export type ReportTarget = { eventId: string; postId?: string } | CompanyPostTarget

export type SafetyReport = {
  id: string
  reason: typeof reportReasons[number]
  details: string
  excerpt?: string
  at: string
  outcome?: 'dismiss' | 'hide' | 'cancel'
  canCancel?: boolean
  canHide?: boolean
  eventRevision?: number
  reportedRevision?: number
} & (
  | { eventId: string; eventTitle: string; postId?: string; kind?: never }
  | (CompanyPostTarget & { eventId?: never; eventTitle?: never })
)

export interface Announcement {
  id: string
  body: string
  at: string
  expires: string
}

export interface FanQuestion {
  id: string
  question: string
  options: [string, string]
  counts: [number, number]
  choice?: 0 | 1
}

export interface Pilot {
  checkIns: number
  visitors: number
  repeatVisitors: number
  multipleHosts: number
}

export interface Session {
  me: Member
  profiles: Record<string, Profile>
  events: Listing[]
  notices: Notice[]
  reports: SafetyReport[]
  announcements: Record<string, Announcement>
  questions: Record<string, FanQuestion>
  pilot?: Pilot
  now: string
  sequence: number
}

export const planTabs = { plans: 'Upcoming', hosting: 'Hosting', following: 'Following', past: 'Past' }
export const planKeys = Object.keys(planTabs) as (keyof typeof planTabs)[]
export const planTab = (value?: string) => planKeys.find(key => key === value) || 'plans'
export type Library = keyof typeof planTabs | 'saved'

export const emptyLibrary: Record<Library, [string, string]> = {
  plans: ['Your calendar is open', 'New invitations and plans you join will appear here.'],
  hosting: ['Bring people together', 'Start a party, a game or a meetup with friends.'],
  following: ['Find your regulars', 'Follow a host to see their upcoming public events here.'],
  past: ['More memories to come', 'After an event, tell us privately if you were there.'],
  saved: ['Keep an idea for later', 'Tap the heart on any public event. Only you can see your saved list.']
}

export const statusText: Record<ResponseStatus, string> = {
  going: 'Going', waiting: 'On waitlist', invited: 'Invited', pending: 'Awaiting approval',
  declined: 'Declined', removed: 'Removed', none: ''
}

export const addUnique = <T,>(values: T[], value: T) => values.includes(value) ? values : [...values, value]
export const without = <T,>(values: T[], value: T) => values.filter(item => item !== value)
export const toggleItem = <T,>(values: T[], value: T) =>
  values.includes(value) ? without(values, value) : [...values, value]

export function eventPath(id: string) {
  return `/event/${encodeURIComponent(id)}`
}

export function profilePath(id: string) {
  return `/host/${encodeURIComponent(id)}`
}

export function priceLabel(price: number) {
  return price ? `€${Number.isInteger(price) ? price : price.toFixed(2)}` : 'Free'
}

'use client'

import {
  createContext, useCallback, useContext, useEffect, useMemo, useRef, useState,
  type ComponentType, type ReactNode
} from 'react'

import { browse, editableEvent, freshFilters, matchesSearch, newEvent, type Filters } from './discover'
import { commandSchema, type Action, type Command, type Receipt } from './commands'
import {
  availableInvites, blockCommand, blockNotice, companionPlan, endEventPrompt, guestAction, guestLabel, guestListField,
  offlineSession, removalHint, rosterCommand, sharingCommand, sharingHint, unblockNotice, visibleGuests,
  withdrawalCommand, withdrawalNotice, withPrivacy, type registration
} from './participation'
import {
  eventPath, reportReasons, statusText, toggleItem, type Category, type City, type CompanyPostTarget, type EventInput,
  type Guest, type GuestListAudience, type Listing, type Profile, type ReportTarget, type Session
} from './catalog'
import { displayDate } from './time'

export interface Feedback { text: string; error: boolean }
export type Submit = (command: Command) => Promise<Receipt | undefined>

interface Client {
  session: Session
  failure: string
  submit: Submit
  refresh: () => Promise<void>
  openReport: (target: ReportTarget) => void
  pending: boolean
  feedback?: Feedback
  flash: (text: string, error?: boolean) => void
  clear: () => void
}

interface ProviderProps {
  baseUrl: string
  actor: string
  initial?: Session
  children: ReactNode
  ReportForm: ComponentType<ReportFormProps>
  fallback: (failure: string, retry: () => void) => ReactNode
}

const Context = createContext<Client | undefined>(undefined)
const Search = createContext<ReturnType<typeof useFilters> | undefined>(undefined)

export function useEventplace() {
  const client = useContext(Context)
  if (!client) throw new Error('Missing EventplaceProvider')
  return client
}

function usePreference<T extends Action<'profile' | 'interests'>>(current: T, conflict: string) {
  const { pending, submit } = useEventplace()
  const [draft, setDraft] = useState<T>()
  const input = draft || current
  const warning = input.revision !== current.revision ? conflict : ''
  const disabled = pending || !draft || Boolean(warning)
  const patch = (fields: Partial<T>) => setDraft(previous => ({ ...(previous || current), ...fields }))

  async function save() {
    if (disabled) return
    const result = await submit(input)
    if (result) setDraft(previous => previous === input ? undefined : previous)

    return result
  }

  return { input, patch, save, warning, disabled, reload: () => setDraft(undefined) }
}

export function useProfileEditor() {
  const { session: { me } } = useEventplace()
  const { name, city, bio, profileRevision = 1 } = me
  const form = usePreference<Action<'profile'>>(
    { type: 'profile', name, city, bio, revision: profileRevision },
    'Your profile changed elsewhere. Copy any edits you want to keep before reloading.'
  )

  return { ...form, disabled: form.disabled || !form.input.name.trim() }
}

export function useInterests() {
  const { session: { me } } = useEventplace()
  const form = usePreference<Action<'interests'>>(
    { type: 'interests', categories: me.interests, revision: me.interestsRevision || 1 },
    'Your interests changed elsewhere. Reload to see the latest choices.'
  )
  const selected = form.input.categories
  const toggle = (name: Category) => form.patch({ categories: toggleItem(selected, name) })

  return { ...form, selected, toggle }
}

export type PreferenceConflict = Pick<ReturnType<typeof useProfileEditor>, 'warning' | 'reload'>

function inboxPath(event: Listing, { me }: Session) {
  if (event.hostId !== me.id) return eventPath(event.id)

  return me.kind === 'company' ? `/studio/events/${event.id}` : `/manage/${event.id}`
}

export function useInbox() {
  const { session, pending, submit } = useEventplace()
  const { notices } = session
  const events = new Map(session.events.map(event => [event.id, event]))
  const unread = notices.some(item => !item.read)
  const markAll = () => submit({ type: 'read', noticeId: notices[0].id, all: true })
  const items = notices.map(item => {
    const event = events.get(item.eventId || '')
    const href = event && inboxPath(event, session)
    const subject = event?.hostId === session.me.id && event.privacy === 'public' && `${event.title} · ${displayDate(event.start)}`
    const date = `${item.read ? '' : 'Unread · '}${subject ? 'Received ' : ''}${displayDate(item.at)}`
    const reportEventId = !event && item.kind === 'access-ended' && item.eventId
    const readLabel = !event && !item.read && `Mark as read: ${item.title}`
    const markRead = () => {
      if (!item.read) submit({ type: 'read', noticeId: item.id, all: false })
    }

    return { ...item, href, subject, date, reportEventId, readLabel, markRead }
  })

  return { items, unread, markAll, pending }
}

export type InboxItem = ReturnType<typeof useInbox>['items'][number]

export function useReportButton(target: ReportTarget) {
  const { openReport } = useEventplace()
  const label = 'kind' in target ? `Report ${target.kind}` : target.postId ? 'Report' : 'Report event'

  return { label, start: () => openReport(target) }
}

const missingPost = 'This post is no longer available. Copy any details you need before closing.'

function companyPostWarning(session: Session, target: CompanyPostTarget) {
  const posts = target.kind === 'announcement' ? session.announcements : session.questions
  const current = posts[target.profileId]
  if (!current) return missingPost
  if (current.id === target.postId) return ''

  return 'This post changed. Copy any details and reopen the report to review the new version.'
}

function reportWarning(session: Session, target: ReportTarget) {
  if ('kind' in target) return companyPostWarning(session, target)

  const event = session.events.find(item => item.id === target.eventId)
  if (target.postId) return event?.posts.some(post => post.id === target.postId) ? '' : missingPost

  const formerGuest = session.notices.some(item => item.kind === 'access-ended' && item.eventId === target.eventId)
  return event || formerGuest ? '' : 'This event is no longer available. Copy any details you need before closing.'
}

export interface ReportFormProps { target: ReportTarget; close: () => void }

export function useReport({ target, close }: ReportFormProps) {
  const { session, submit, pending, failure, refresh } = useEventplace()
  const [reason, setReason] = useState<typeof reportReasons[number]>(reportReasons[0])
  const [details, setDetails] = useState('')
  const warning = failure ? 'Reconnect to send this report. Your draft will stay here.' : reportWarning(session, target)

  async function send() {
    if (warning) return
    const action = 'kind' in target
      ? { type: 'reportCompanyPost', ...target, reason, details } as const
      : { type: 'report', ...target, reason, details } as const
    if (await submit(action)) close()
  }

  const retry = failure ? refresh : undefined
  return { reason, setReason, details, setDetails, send, disabled: pending || Boolean(warning), warning, retry }
}

export function useRoster(event: Listing) {
  const { session: { profiles } } = useEventplace()
  const [query, search] = useState('')
  const roster = visibleGuests(event)
  const guests = roster.filter(guest => matchesSearch([profiles[guest.id].name], query))
  const searchable = roster.length > 1 || Boolean(query)
  const empty = event.state === 'draft' ? 'No guests added yet.' : 'No guests on the list.'

  return { guests, profiles, query, search, searchable, empty: query ? 'No guests match that name.' : empty }
}

export function useGoingList(event: Listing) {
  const { session: { me, profiles }, pending, submit, clear } = useEventplace()
  const [open, setOpen] = useState(false)
  const list = event.goingList
  const people = (list?.ids || []).map(id => profiles[id])
  const checked = people.some(person => person.id === me.id)
  const count = people.length === 1 ? '1 guest sharing' : `${people.length} guests sharing`
  const summary = people.length ? count : 'No names shared yet'
  const show = () => { clear(); setOpen(true) }
  const close = () => setOpen(false)
  const change = (active: boolean) => submit(sharingCommand(event, active))
  const toggle = list?.sharingRevision && { checked, change, disabled: pending, hint: sharingHint(event.guestListAudience) }

  return { people, me, summary, open, show, close, toggle }
}

type EventConfirmation = Action<'cancel' | 'discard'> | Extract<Command, { responseRevision: number }>
type ConfirmedAction = EventConfirmation | Action<'block'>

function eventWarning(original: EventConfirmation, current: EventConfirmation) {
  if (original.eventId !== current.eventId || original.revision !== current.revision || original.type !== current.type) {
    return 'This event changed. Go back to review the latest details before continuing.'
  }
  if (!('responseRevision' in original && 'responseRevision' in current)) return ''

  const samePerson = original.type !== 'guest' || (current.type === 'guest' && original.personId === current.personId)
  if (samePerson && original.responseRevision === current.responseRevision) return ''
  return 'This RSVP changed. Go back to review the latest status.'
}

function confirmationWarning(original: ConfirmedAction, current: ConfirmedAction) {
  if (original.type !== 'block' && current.type !== 'block') return eventWarning(original, current)

  const unchanged = original.type === 'block' && current.type === 'block' && original.profileId === current.profileId &&
    original.active === current.active && original.revision === current.revision

  return unchanged ? '' : 'Your block settings changed. Go back to review this profile.'
}

function useConfirmation(command: ConfirmedAction, label: string, onSuccess?: () => void) {
  const { submit, clear } = useEventplace()
  const [target, setTarget] = useState<{ command: ConfirmedAction; label: string }>()
  const close = () => setTarget(active => active === target ? undefined : active)
  const warning = target ? confirmationWarning(target.command, command) : ''

  function show() {
    clear()
    setTarget({ command, label })
  }

  async function confirm() {
    if (!target || warning) return
    if (!await submit(target.command)) return

    close()
    onSuccess?.()
  }

  const dialog = target && { label: target.label, warning, confirm, close }
  return { show, dialog }
}

export function useBlock(profile: Profile) {
  const { session, pending } = useEventplace()
  const command = blockCommand(session.me, profile.id)
  const label = command.active ? 'Block profile' : 'Unblock'
  const { show, dialog } = useConfirmation(command, label)
  const verb = command.active ? 'Block' : 'Unblock'
  const title = dialog?.warning ? 'Review this profile' : `${verb} ${profile.name}?`
  const status = command.active ? 'You haven’t blocked this profile.' : 'You’ve blocked this profile.'
  const notice = dialog?.warning ? `${profile.name} · ${status}` : command.active ? blockNotice : unblockNotice

  return { label, pending, show, dialog: dialog && { ...dialog, title }, notice, blocking: command.active }
}

export function useEndEvent(event: Listing, onDiscard: () => void) {
  const { type, action, title, label, notice } = endEventPrompt(event)
  const command = { type, eventId: event.id, revision: event.revision }
  const { show, dialog } = useConfirmation(command, label, type === 'discard' ? onDiscard : undefined)
  const summary = `${event.title} · ${displayDate(event.start)}`

  return { action, show, dialog: dialog && { ...dialog, title }, summary, notice }
}

export function useGuestActions(event: Listing, guest: Guest) {
  const { session, submit, pending } = useEventplace()
  const person = session.profiles[guest.id]
  const primary = guestAction(event, guest, person)
  const { show, dialog } = useConfirmation(rosterCommand(event, guest, 'remove'), 'Remove guest')
  const run = () => primary && submit(rosterCommand(event, guest, primary.action))
  const title = dialog?.warning ? 'Review this guest' : `Remove ${person.name}?`
  const notice = dialog?.warning ? `${person.name} · ${guestLabel(event, guest, person)}` : removalHint(event, guest)

  return { person, primary, pending, run, show, dialog: dialog && { ...dialog, title }, notice }
}

export function useRsvp(event: Listing, response: ReturnType<typeof registration>, onLeave: () => void, onJoin?: () => void) {
  const { pending, submit } = useEventplace()
  const { mode, label } = response
  const leave = mode === 'leave'
  const invite = mode === 'invite'
  const withdrawal = invite ? 'Decline invitation' : label
  const { show, dialog } = useConfirmation(withdrawalCommand(event), withdrawal, event.privacy === 'private' ? onLeave : undefined)
  const title = dialog?.warning ? 'Review your RSVP' : `${withdrawal}?`
  const status = event.checkedIn ? 'Checked in' : statusText[event.status] || 'No RSVP'
  const notice = dialog?.warning ? `${event.title} · ${status}` : withdrawalNotice(event)

  async function join() {
    if (await submit({ type: 'rsvp', eventId: event.id, active: true })) onJoin?.()
  }

  return { pending, leave, invite, label, respond: leave ? show : join, decline: show, dialog: dialog && { ...dialog, title }, notice }
}

function useFilters(city: City) {
  const [filters, setFilters] = useState(() => freshFilters(city))
  const [featuredId, feature] = useState('')
  useEffect(() => {
    setFilters(previous => previous.city === city ? previous : { ...previous, city })
  }, [city])
  const change = (delta: Partial<Filters>) => setFilters(previous => ({ ...previous, ...delta }))
  const reset = () => setFilters(freshFilters(filters.city))

  return { filters, change, reset, featuredId, feature }
}

function SearchProvider({ city, children }: { city: City; children: ReactNode }) {
  const search = useFilters(city)
  return <Search.Provider value={search}>{children}</Search.Provider>
}

export function useDiscover() {
  const { session } = useEventplace()
  const { filters, change, reset, featuredId, feature } = useContext(Search)!
  const { spotlight, index, cards, filtered, hosts } = useMemo(() => browse(session, filters, featuredId), [session, filters, featuredId])
  const go = (slide: number) => feature(spotlight[slide].id)
  const summary = `${cards.length} ${cards.length === 1 ? 'event' : 'events'} in ${filters.city}`
  const empty = hosts.length
    ? { title: 'No matching dates', text: 'Open a host above to see their calendar and follow them for new dates.' }
    : { title: 'Let’s try another plan', text: 'Try a different day, a new city or a wider search.' }

  return { filters, change, reset, cards, filtered, hosts, summary, empty, spotlight: { events: spotlight, index, go } }
}

export type SpotlightProps = ReturnType<typeof useDiscover>['spotlight']

export interface EditOptions {
  current?: Listing
  companion?: Listing
  copy?: Listing
}

function initialForm(options: EditOptions, session: Session) {
  const base = newEvent(session.now, session.me.city)
  if (options.current) return editableEvent(options.current)
  if (options.companion) return companionPlan(options.companion, session.now)
  if (options.copy) return { ...editableEvent(options.copy), start: base.start, guestListAudience: base.guestListAudience }
  return base
}

export function useEditor(options: EditOptions) {
  const { session, submit, flash, pending } = useEventplace()
  const [event, set] = useState(() => initialForm(options, session))
  const [revision, setRevision] = useState(options.current?.revision || 1)
  const [dates, repeat] = useState(1)
  const [guests, invite] = useState<string[]>([])
  const people = useMemo(() => availableInvites(session), [session])
  const audienceLocked = Boolean(options.current || options.companion || options.copy?.privacy === 'private')
  const patch = (change: Partial<EventInput>) => set(value => ({ ...value, ...change }))
  const setPrivacy = (privacy: EventInput['privacy']) => set(value => withPrivacy(value, privacy))
  const list = { ...guestListField(event, options.current), choose: (guestListAudience: GuestListAudience) => patch({ guestListAudience }) }
  const changed = Boolean(options.current && options.current.revision !== revision)

  useEffect(() => {
    invite(selected => {
      const eligible = selected.filter(id => people.some(person => person.id === id))
      return eligible.length === selected.length ? selected : eligible
    })
  }, [people])

  function reload() {
    if (!options.current) return
    set(editableEvent(options.current))
    setRevision(options.current.revision)
  }

  async function save(draft = false) {
    if (changed) return
    const invitees = event.privacy === 'private' ? guests : []
    const create: Command = { type: 'create', sourceId: options.companion?.id, input: event, dates: draft ? 1 : dates, draft, invitees }
    const action: Command = options.current
      ? { type: 'edit', input: event, revision, eventId: options.current.id }
      : create
    const result = commandSchema.safeParse(action)
    if (!result.success) {
      flash(`Check the ${String(result.error.issues[0].path.at(-1) || 'event details')} before saving.`, true)
      return
    }
    return (await submit(action))?.eventId
  }

  return { event, patch, setPrivacy, list, dates, repeat, guests, invite, people, pending: pending || changed, save, audienceLocked, changed, reload, revision }
}

export type GuestListField = ReturnType<typeof useEditor>['list']

export function useListSettings(event: Listing, close: () => void) {
  const editor = useEditor({ current: event })
  const { list, changed, pending } = editor
  const warning = changed ? 'This event changed. Close and reopen to review the latest setting.' : ''

  async function save() {
    if (list.changed && await editor.save()) close()
  }

  return { list, warning, save, disabled: pending || !list.changed }
}

type Network = Pick<ProviderProps, 'baseUrl' | 'actor'>

async function request({ baseUrl, actor }: Network, command?: Command): Promise<Receipt> {
  const controller = new AbortController()
  const deadline = setTimeout(() => controller.abort(), 8000)
  try {
    const response = await fetch(`${baseUrl}/api/session`, {
      method: command ? 'POST' : 'GET', signal: controller.signal,
      headers: { 'X-Eventplace-Demo': actor, 'Content-Type': 'application/json' },
      body: command ? JSON.stringify(command) : undefined
    })
    const data = await response.json()
    if (!response.ok) throw new Error(data.error || 'Couldn’t save that change.')
    return data
  } finally {
    clearTimeout(deadline)
  }
}

function describe(error: unknown) {
  if (error instanceof Error && error.name === 'Error') return error.message
  return 'Can’t reach Eventplace. Check the local server and try again.'
}

function useFeedback() {
  const [feedback, setFeedback] = useState<Feedback>()
  const clear = useCallback(() => setFeedback(undefined), [])
  const flash = useCallback((text: string, error = false) => setFeedback({ text, error }), [])
  useEffect(() => {
    if (!feedback) return
    const timer = setTimeout(clear, feedback.error ? 6500 : 3200)
    return () => clearTimeout(timer)
  }, [feedback, clear])
  return { feedback, flash, clear }
}

function useSnapshot({ actor, baseUrl, initial }: ProviderProps) {
  const [session, setSession] = useState(initial)
  const [failure, setFailure] = useState('')
  const latest = useRef(0)
  const replace = useCallback((next: Session) => {
    latest.current++
    setSession(previous => {
      if (!previous || next.sequence > previous.sequence || (next.sequence === previous.sequence && next.now > previous.now)) return next
      return previous
    })
    setFailure('')
  }, [])
  const refresh = useCallback(async () => {
    const attempt = ++latest.current
    try {
      const { session } = await request({ actor, baseUrl })
      if (attempt === latest.current) replace(session)
    } catch (error) {
      if (attempt === latest.current) setFailure(describe(error))
    }
  }, [actor, baseUrl, replace])
  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, 10000)
    return () => clearInterval(timer)
  }, [refresh])
  const visible = useMemo(() => session && failure ? offlineSession(session) : session, [session, failure])

  return { session: visible, failure, refresh, replace }
}

function useSubmit(network: Network, sync: ReturnType<typeof useSnapshot>, flash: Client['flash']) {
  const [pending, setPending] = useState(false)
  const busy = useRef(false)
  const submit: Submit = async command => {
    if (busy.current) return
    busy.current = true
    setPending(true)
    try {
      const data = await request(network, command)
      sync.replace(data.session)
      if (data.message) flash(data.message)
      return data
    } catch (error) {
      flash(describe(error), true)
      await sync.refresh()
    } finally {
      busy.current = false
      setPending(false)
    }
  }
  return { pending, submit }
}

export function EventplaceProvider(props: ProviderProps) {
  const [report, openReport] = useState<ReportTarget>()
  const feedback = useFeedback()
  const sync = useSnapshot(props)
  const { session, failure, refresh } = sync
  const actions = useSubmit(props, sync, feedback.flash)
  if (!session) return props.fallback(failure, refresh)
  const pending = !session.sequence || actions.pending
  const closeReport = () => openReport(active => active === report ? undefined : active)

  return (
    <Context.Provider value={{ session, failure, refresh, ...actions, pending, ...feedback, openReport }}>
      <SearchProvider city={session.me.city}>{props.children}</SearchProvider>
      {report && <props.ReportForm target={report} close={closeReport} />}
    </Context.Provider>
  )
}

import { z } from 'zod'

import { categories, cities, guestListKeys, reportReasons, type Session } from './catalog'
import { covers } from './photos'
import { validDate } from './time'

const id = z.string().regex(/^[a-z0-9-]{1,80}$/)
const city = z.enum(cities)
const category = z.enum(categories)
const text = (limit: number) => z.string().trim().min(1).max(limit)
const active = z.boolean()
const target = { eventId: id }
const revision = z.int().positive()
const edit = { ...target, revision }
const rsvp = { type: z.literal('rsvp'), ...target }
const guest = { type: z.literal('guest'), ...edit, personId: id }
const report = { reason: z.enum(reportReasons), details: z.string().trim().max(500) }
const review = { type: z.literal('review'), reportId: id }
const input = z.strictObject({
  title: text(70),
  description: text(1400),
  start: z.string().refine(validDate, 'Choose a valid date and time.'),
  duration: z.int().min(15).max(1440),
  venue: text(100),
  city,
  category,
  cover: z.enum(covers),
  price: z.number().min(0).max(10000).multipleOf(0.01),
  capacity: z.int().min(1).max(100000),
  privacy: z.enum(['public', 'private']),
  guestListAudience: z.enum(guestListKeys).optional(),
  solo: active
}).refine(event => event.privacy === 'public' || event.guestListAudience !== 'everyone', { path: ['guestListAudience'] })

export const commandSchema = z.discriminatedUnion('type', [
  z.strictObject({ type: z.literal('save'), ...target, active }),
  z.strictObject({ type: z.literal('follow'), profileId: id, active }),
  z.strictObject({ type: z.literal('publishAnnouncement'), body: text(280), previousId: id.optional() }),
  z.strictObject({ type: z.literal('removeAnnouncement'), announcementId: id }),
  z.strictObject({ type: z.literal('ask'), question: text(140), options: z.tuple([text(50), text(50)]) }),
  z.strictObject({ type: z.literal('vote'), profileId: id, questionId: id, choice: z.union([z.literal(0), z.literal(1), z.literal('clear')]) }),
  z.strictObject({ type: z.literal('closeQuestion'), questionId: id }),
  z.strictObject({ type: z.literal('block'), profileId: id, active, revision }),
  z.strictObject({ type: z.literal('profile'), revision, name: text(48), city, bio: z.string().trim().max(280) }),
  z.strictObject({ type: z.literal('interests'), revision, categories: z.array(category).max(categories.length) }),
  z.strictObject({ type: z.literal('read'), noticeId: id, all: active }),
  z.discriminatedUnion('active', [
    z.strictObject({ ...rsvp, active: z.literal(true) }),
    z.strictObject({ ...rsvp, active: z.literal(false), revision, responseRevision: revision })
  ]),
  z.strictObject({ type: z.literal('shareRsvp'), ...edit, sharingRevision: revision, active }),
  z.strictObject({ type: z.literal('attendance'), ...target, answer: z.enum(['yes', 'no']) }),
  z.strictObject({
    type: z.literal('create'), input, draft: active, dates: z.int().min(1).max(4),
    invitees: z.array(id).max(8), sourceId: id.optional()
  }),
  z.strictObject({ type: z.literal('edit'), ...edit, input }),
  z.strictObject({ type: z.literal('publish'), ...edit }),
  z.strictObject({ type: z.literal('cancel'), ...edit }),
  z.strictObject({ type: z.literal('discard'), ...edit }),
  z.strictObject({ type: z.literal('lock'), ...target, active }),
  z.discriminatedUnion('action', [
    z.strictObject({ ...guest, action: z.literal('invite') }),
    z.strictObject({ ...guest, action: z.enum(['approve', 'check-in', 'undo', 'remove']), responseRevision: revision })
  ]),
  z.strictObject({ type: z.literal('post'), ...target, body: text(600), kind: z.enum(['comment', 'update']) }),
  z.strictObject({ type: z.literal('removePost'), ...target, postId: id }),
  z.strictObject({ type: z.literal('report'), ...target, ...report, postId: id.optional() }),
  z.strictObject({ type: z.literal('reportCompanyPost'), ...report, profileId: id, postId: id, kind: z.enum(['announcement', 'question']) }),
  z.discriminatedUnion('outcome', [
    z.strictObject({ ...review, outcome: z.enum(['dismiss', 'hide']) }),
    z.strictObject({ ...review, outcome: z.literal('cancel'), revision })
  ])
])

export type Command = z.infer<typeof commandSchema>
export type Action<K extends Command['type']> = Extract<Command, { type: K }>
export interface Receipt {
  session: Session
  message?: string
  eventId?: string
}

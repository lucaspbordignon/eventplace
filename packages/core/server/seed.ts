import { moderator, people, type Category, type City, type Member, type Profile } from '../catalog'
import type { Cover, Portrait } from '../photos'
import { addDays, dayOf, localNow, timeOf } from '../time'

import { announcement } from './fans'
import { invitationTitle, type Occurrence, type State } from './model'

type Club = [id: string, name: string, avatar: Cover, bio: string, city?: City]

const clubs: Club[] = [
  ['afterglow', 'Afterglow Social Club', 'sunset', 'Small stages, big feelings. We put on open-air sets and late-night shows around Lisbon.'],
  ['rally', 'Rally Club', 'tennis', 'Social tennis, all levels. Come with a racket or borrow one of ours. We always find you a partner.'],
  ['table', 'Mesa Comum', 'dinner', 'A seat for everyone. Join us for shared plates, hands-on kitchens and long lunches.'],
  ['tide', 'First Wave', 'surf', 'A crew of ocean lovers who remember their first wave. We teach in small groups, rain or shine.', 'Cascais'],
  ['atelier', 'Atelier Lado B', 'paint', 'A tiny shared studio with big windows, a well-used kiln and a kettle that’s always on.'],
  ['outside', 'Bons Dias', 'yoga', 'Good mornings outside. Bring a mat, a bike or simply yourself.'],
  ['tempo', 'Tempo Livre', 'indie', 'Everything after dark, from vinyl nights and Sunday screenings to sweaty dance floors.'],
  ['green', 'Green Line Tennis', 'play', 'Drop-in courts and welcoming coaches. Beginner is our favorite level.'],
  ['west', 'Westside Courts', 'clay', 'Clay court socials in the west of the city. No memberships, rankings or doubles partner needed.'],
  ['norte', 'Clube Norte', 'porto', 'Walks, live sessions and good company on both sides of the Douro.', 'Porto']
]

function member(profile: Profile): Member {
  return { ...profile, interests: [], following: [], saved: [], blocked: [] }
}

function members() {
  const personal = Object.entries(people).map(([id, name]) =>
    member({ id, name, avatar: id as Portrait, kind: 'person', bio: '', city: 'Lisbon' }))
  const companies = clubs.map(([id, name, avatar, bio, city = 'Lisbon']) =>
    member({ id, name, avatar, bio, city, kind: 'company' }))
  const team = member({ id: moderator, kind: 'team', avatar: 'alex', name: 'Review team', city: 'Lisbon', bio: '' })
  personal[0].saved = ['clay-coffee', 'jazz']
  personal[0].bio = 'Here for new music, long dinners and my first decent serve.'
  personal[1].following = ['afterglow', 'rally']
  personal[2].following = ['table', 'afterglow']
  return [...personal, ...companies, team]
}

interface Fixture {
  id: string
  host: string
  title: string
  category: Category
  cover: Cover
  day: number
  time: string
  venue: string
  description: string
  price?: number
  city?: City
  capacity?: number
  featured?: boolean
  solo?: boolean
  guests?: Portrait[]
  guestListAudience?: Occurrence['guestListAudience']
  sharing?: Portrait[]
  invitees?: Portrait[]
}

const fixtures: Fixture[] = [
  {
    id: 'sunset-sessions', host: 'afterglow', title: 'Sunset Sessions', category: 'Music', cover: 'sunset',
    day: 3, time: '17:00', venue: 'LX Factory, Alcântara', featured: true, capacity: 220,
    guests: ['leo', 'rosa', 'ines', 'theo', 'alex', 'eva', 'nia'],
    description: 'Catch the last light over the bridge with three local DJs, a courtyard full of friends and a few surprise guests. Expect warm house, Brazilian grooves and a very good reason to stay for one more track.\n\nCome through the main gate on Rua Rodrigues de Faria. Look for the yellow flower by the decks. Doors open 15 minutes early.'
  },
  {
    id: 'tennis-tonic', host: 'rally', title: 'Tennis & Tonic', category: 'Sports', cover: 'clay',
    day: 0, time: '19:00', venue: 'Clube VII, Parque Eduardo VII', capacity: 12, guests: ['rosa', 'ines', 'leo'],
    description: 'Six short rounds of doubles on the clay. Come solo and we’ll rotate partners after every round. Finish at the clubhouse with a homemade citrus tonic. Meet at court three. Loaner rackets are ready.'
  },
  {
    id: 'disco', host: 'tempo', title: 'Disco After Dark', category: 'Nightlife', cover: 'indie',
    day: 0, time: '22:00', venue: 'Village Underground, Alcântara', price: 12, guests: ['theo', 'leo'],
    description: 'A night of disco, boogie and oddball edits with a live percussion set at midnight. Leave your coat at the door, bring a friend and find us under the mirror ball. Entry is paid at the venue. Adults only.'
  },
  {
    id: 'long-table', host: 'table', title: 'The Long Table', category: 'Food & drink', cover: 'dinner',
    day: 1, time: '18:30', venue: 'Mercado de Santa Clara', price: 24, capacity: 18, guests: ['eva', 'alex'],
    description: 'One communal table, four family recipes and a seat with your name on it. Our neighborhood cooks tell the story behind each dish as we pass the plates. Vegetarian options available. Pay your host on arrival.'
  },
  {
    id: 'first-wave', host: 'tide', title: 'First Wave Surf Club', category: 'Outdoors', cover: 'surf',
    day: 2, time: '08:30', venue: 'Cais do Sodré · beach shuttle', price: 18, capacity: 10, featured: true,
    guests: ['rosa', 'ines', 'alex', 'theo'], guestListAudience: 'everyone', sharing: ['rosa', 'ines', 'theo'],
    description: 'A beginner lesson in small waves with a ride to the coast. Meet under the station clock for the shuttle. Boards and wetsuits are included. Bring a towel and a warm layer for the ride back.'
  },
  {
    id: 'clay-coffee', host: 'atelier', title: 'Clay & Coffee', category: 'Arts', cover: 'pottery',
    day: 2, time: '11:00', venue: 'Lado B, Graça', price: 20, capacity: 8,
    description: 'Hand-build a little bowl while the coffee brews. We’ll fire and glaze everything for you. Pick up your work at the studio in two weeks. No experience needed.'
  },
  {
    id: 'slow-sunday', host: 'outside', title: 'Stretch by the River', category: 'Wellness', cover: 'yoga',
    day: 3, time: '09:30', venue: 'Jardim do Passeio dos Heróis do Mar',
    description: 'A gentle, open-air flow with the Tagus in view. Bring a mat and water. Meet on the lawn next to the cycle path. Stay for a walk with the group afterward.'
  },
  {
    id: 'coffee-loop', host: 'outside', title: 'Coffee Walks', category: 'Social', cover: 'coffee',
    day: 3, time: '10:30', venue: 'Jardim da Estrela',
    description: 'New to Lisbon? Pick up a coffee, find the blue bench by the bandstand and walk the garden with neighbors. We pair up for short conversations along the way.'
  },
  {
    id: 'jazz', host: 'afterglow', title: 'Jazz in the Courtyard', category: 'Music', cover: 'jazz',
    day: 4, time: '20:00', venue: 'Casa do Capitão, Beato', price: 8, guests: ['maya', 'leo', 'ines', 'theo'],
    description: 'An intimate set of trumpet, upright bass and drums, then an open jam. The first set starts at eight sharp. Find us in the courtyard behind the green door. Pay at the door.'
  },
  {
    id: 'green-line', host: 'green', title: 'Beginner Doubles', category: 'Sports', cover: 'tennis',
    day: 4, time: '18:00', venue: 'Campo Grande Tennis', capacity: 8,
    description: 'Borrow a racket and come as you are. We’ll go over scoring, warm up together and make four pairs for a friendly round of doubles.'
  },
  {
    id: 'brunch', host: 'table', title: 'Brunch Above the City', category: 'Food & drink', cover: 'terrace',
    day: 5, time: '11:30', venue: 'Miradouro de Santa Catarina', price: 15, featured: true,
    description: 'A sunny table overlooking the river, piles of warm pastries and new people to meet. Find the little orange flag at the terrace entrance. Pay at the venue.'
  },
  {
    id: 'paint-club', host: 'atelier', title: 'Paint Your Postcard', category: 'Arts', cover: 'paint',
    day: 5, time: '15:30', venue: 'Lado B, Graça', capacity: 4, guests: ['ines', 'alex', 'theo', 'eva'],
    description: 'Paint a mini landscape from the terrace. All paints, paper and postage included. A teacher will be on hand to help you mix the perfect Lisbon blue.'
  },
  {
    id: 'west-side', host: 'west', title: 'Racket Roulette', category: 'Sports', cover: 'play',
    day: 6, time: '19:30', venue: 'Restelo Tennis Courts', capacity: 16,
    description: 'Meet us courtside to draw a doubles partner from a hat. Four rounds, a relaxed pace and a long lemonade break halfway through.'
  },
  {
    id: 'vinyl', host: 'afterglow', title: 'All Vinyl, All Night', category: 'Nightlife', cover: 'neon',
    day: 7, time: '21:30', venue: 'Musicbox, Cais do Sodré', price: 10,
    description: 'Our resident selectors play their favorite B-sides in a tiny room with a big sound. Bring a record for the midnight swap. Door sales only.'
  },
  {
    id: 'dumplings', host: 'table', title: 'Dumpling Workshop', category: 'Food & drink', cover: 'dumplings',
    day: 8, time: '16:30', venue: 'Mercado de Arroios', price: 15,
    description: 'Fold, steam and eat dumplings from scratch. Mix the filling in pairs and learn three ways to pleat. Ingredients and recipes included.'
  },
  {
    id: 'film', host: 'tempo', title: 'Secret Cinema Club', category: 'Arts', cover: 'cinema',
    day: 9, time: '20:00', venue: 'Cinema São Jorge', solo: false, price: 6,
    description: 'Bring a friend and settle in for a surprise 35 mm screening. This edition is a paired activity. Pick up admission at the box office.'
  },
  {
    id: 'birthday', host: 'afterglow', title: 'Afterglow Turns Three', category: 'Social', cover: 'balloons',
    day: 16, time: '18:00', venue: 'LX Factory, Alcântara',
    description: 'Three years of sunsets, friends and dancing. We’re planning a birthday party with cake and a little surprise on the main stage.'
  },
  {
    id: 'birthday-picnic', host: 'nia', title: 'Nia’s Birthday Picnic', category: 'Social', cover: 'balloons',
    day: 2, time: '15:00', venue: 'The yellow courtyard, Demo House', capacity: 8, invitees: ['maya'],
    description: 'I’ll bring the cake and a stack of records. Bring a picnic blanket and a song we should play. Look for the balloons at the garden gate.'
  },
  {
    id: 'porto-gold', host: 'norte', title: 'Golden Hour Photo Walk', category: 'Outdoors', cover: 'porto',
    city: 'Porto', day: 1, time: '16:00', venue: 'Jardim do Morro', featured: true,
    description: 'Follow the river as the light changes, with a local photographer to guide you. Phones and cameras welcome. Meet by the upper bridge entrance.'
  },
  {
    id: 'porto-market', host: 'norte', title: 'Market Morning', category: 'Food & drink', cover: 'market',
    city: 'Porto', day: 3, time: '10:30', venue: 'Mercado do Bolhão',
    description: 'Meet the people behind the stalls and choose some ingredients for a shared picnic. Meet at the southern entrance.'
  },
  {
    id: 'porto-dance', host: 'norte', title: 'Dancing on the Square', category: 'Social', cover: 'dance',
    city: 'Porto', day: 5, time: '18:30', venue: 'Praça dos Leões',
    description: 'An outdoor dance lesson followed by an open floor. Bring water, flat shoes and your favorite first song.'
  },
  {
    id: 'cascais-wave', host: 'tide', title: 'Surf at Guincho', category: 'Sports', cover: 'surf',
    city: 'Cascais', day: 1, time: '10:00', venue: 'Praia do Guincho', featured: true,
    description: 'Catch small waves with local coaches. Bring your board and check in at the yellow tent by the steps.'
  },
  {
    id: 'cascais-ride', host: 'tide', title: 'Coast by Bike', category: 'Outdoors', cover: 'ride',
    city: 'Cascais', day: 2, time: '13:30', venue: 'Cascais Marina',
    description: 'A gentle loop along the water with a break at the lighthouse. Bring a bike, a helmet and a snack.'
  },
  {
    id: 'picnic', host: 'tide', title: 'Picnic by the Pier', category: 'Social', cover: 'picnic',
    city: 'Cascais', day: 4, time: '12:30', venue: 'Praia da Rainha',
    description: 'Bring something small to share. Find the striped umbrellas and stay for a few rounds of beach games.'
  },
  {
    id: 'last-set', host: 'afterglow', title: 'Late Set at the Loft', category: 'Music', cover: 'party',
    day: -5, time: '19:00', venue: 'The Loft, Marvila', guests: ['maya', 'theo', 'eva', 'ines', 'leo'],
    description: 'An early evening DJ set and a chance to meet the crew behind our open-air parties.'
  }
]

function instance(fixture: Fixture, today: string): Occurrence {
  const { host, day, time, guests = [], invitees, sharing, ...data } = fixture
  const start = `${dayOf(addDays(today, day))}T${time}`

  return {
    price: 0, duration: 120, capacity: 36, solo: true, city: 'Lisbon',
    featured: false, privacy: invitees ? 'private' : 'public', ...data, hostId: host, start, revision: 1,
    state: fixture.id === 'birthday' ? 'draft' : 'published', locked: false,
    guests: (invitees || guests).map(id => ({ id, status: invitees ? 'invited' : 'going', checkedIn: day < 0 })),
    rsvpSharing: sharing && Object.fromEntries(sharing.map(id => [id, { active: true, revision: 2 }])),
    posts: [], attendance: {}
  }
}

export function seed(now = localNow()): State {
  const today = timeOf(now) < '18:30' ? now : addDays(now, 1)
  const events = fixtures.map(item => instance(item, today))
  const jazz = events.find(event => event.id === 'jazz')!
  jazz.posts.push(
    { id: 'green-door', author: 'afterglow', kind: 'update', body: 'Meet us behind the green door. We moved the first set into the courtyard.', at: now },
    { id: 'trumpet', author: 'leo', kind: 'comment', body: 'Bringing my trumpet for the jam. Anyone else playing?', at: now }
  )

  return {
    sequence: 1, members: members(), events, reports: [],
    announcements: {
      afterglow: announcement('solo-welcome', 'Coming solo? Look for the yellow flower by the decks. We’ll introduce you to the crew before the first set.', now)
    },
    questions: {
      afterglow: { id: 'next-stage', question: 'Which set should we add next?', options: ['Rooftop jazz', 'Disco by the river'], votes: { leo: 0, nia: 1 } }
    },
    notices: [
      { id: 'picnic-invite', eventId: 'birthday-picnic', recipient: 'maya', at: now, read: false, title: invitationTitle, kind: 'invitation' },
      { id: 'doors', eventId: 'jazz', recipient: 'maya', at: now, read: false, title: 'Jazz in the Courtyard has a new host update.' }
    ]
  }
}

import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { DatabaseSync } from 'node:sqlite'

import { defaultHost, demoVisitors, hasEnded, localNow, moderator } from '@eventplace/core'
import { execute, project, publicListings, Rejected, seed, visitorPreview, type State } from '@eventplace/core/server'

function storage() {
  const folder = process.env.EVENTPLACE_DATA_DIR || join(process.cwd(), '.eventplace')
  mkdirSync(folder, { recursive: true })
  const db = new DatabaseSync(join(folder, 'eventplace.sqlite'), { timeout: 3000 })
  db.exec('CREATE TABLE IF NOT EXISTS app (id INTEGER PRIMARY KEY, sequence INTEGER, data TEXT NOT NULL)')
  if (!db.prepare('SELECT 1 FROM app WHERE id = 1').get()) {
    db.prepare('INSERT OR IGNORE INTO app VALUES (1, 1, ?)').run(JSON.stringify(seed()))
  }
  return db
}

let database: DatabaseSync | undefined

function readState(): State {
  database ||= storage()
  const row = database.prepare('SELECT data FROM app WHERE id = 1').get()
  return JSON.parse(String(row?.data))
}

export function openDemo(id: string) {
  return project(readState(), id, localNow())
}

export function publicListing(id: string) {
  const now = localNow()
  return publicListings(readState()).find(item => item.id === id && !hasEnded(item, now))
}

export function publicHost(id: string) {
  const host = readState().members.find(member => member.id === id && member.kind !== 'team')
  if (!host) return

  const { name, bio, city, avatar } = host
  return { name, bio, city, avatar }
}

export function openWorkspace(mode: 'visitor' | 'studio' | 'admin', id = '') {
  if (mode === 'admin') return { actor: moderator }
  const state = readState()
  if (mode === 'studio') {
    const company = state.members.find(person => person.id === id && person.kind === 'company')
    return { actor: company?.id || defaultHost }
  }

  const actor = demoVisitors.find(person => id === person) || demoVisitors[0]
  return { actor, initial: visitorPreview(state, actor, localNow()) }
}

export function commit(id: string, input: unknown) {
  const state = readState()
  const before = state.sequence
  const result = execute(state, id, input)
  const save = database!.prepare('UPDATE app SET sequence = ?, data = ? WHERE id = 1 AND sequence = ?')
  const write = save.run(state.sequence, JSON.stringify(state), before)
  if (!write.changes) throw new Rejected('Someone just updated this event. Refresh and try again.')
  return result
}

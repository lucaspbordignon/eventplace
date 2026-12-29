import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { backup, DatabaseSync } from 'node:sqlite'

import { seed } from '@eventplace/core/server'

async function reset() {
  const folder = process.env.EVENTPLACE_DATA_DIR || 'apps/web/.eventplace'
  const file = join(folder, 'eventplace.sqlite')
  if (!existsSync(file)) return console.log('No local data yet. Opening Eventplace will load the demo.')

  const db = new DatabaseSync(file, { timeout: 3000 })
  try {
    const before = Number(db.prepare('SELECT sequence FROM app WHERE id = 1').get()?.sequence)
    const copy = join(folder, `before-reset-${Date.now()}.sqlite`)
    await backup(db, copy)
    const next = { ...seed(), sequence: before + 1 }
    const save = db.prepare('UPDATE app SET data = ?, sequence = ? WHERE id = 1 AND sequence = ?')
    if (!save.run(JSON.stringify(next), next.sequence, before).changes) throw new Error('Demo changed. Try again.')

    console.log(`Demo refreshed. Previous data: ${copy}`)
  } finally {
    db.close()
  }
}

reset().catch(error => {
  console.error(error)
  process.exitCode = 1
})

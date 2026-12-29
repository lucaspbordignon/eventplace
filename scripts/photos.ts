import { execFile } from 'node:child_process'
import { mkdir, readFile } from 'node:fs/promises'
import { promisify } from 'node:util'
import sharp from 'sharp'

import { photos, portraits } from '../packages/core/photos'

const run = promisify(execFile)
const folder = 'apps/web/public/photos'

async function fetchPhoto(name: string, id: string) {
  const face = Object.hasOwn(portraits, name)
  const size = face ? 'w=200&h=200&crop=faces' : 'w=1920&h=1050'
  const url = `https://images.unsplash.com/photo-${id}?${size}&fit=crop&q=86`
  const file = `${folder}/${name}.jpg`
  await run('curl', ['-fsSL', '--retry', '3', '--max-time', '40', url, '-o', file])
  const source = await readFile(file)
  const meta = await sharp(source).metadata()
  if (meta.format !== 'jpeg') throw new Error(`Unexpected source for ${name}`)
  if (face) return

  await sharp(source).resize(800).jpeg({ quality: 84 }).toFile(`${folder}/${name}-sm.jpg`)
}

async function download() {
  await mkdir(folder, { recursive: true })
  const files = Object.entries({ ...photos, ...portraits })

  for (let i = 0; i < files.length; i += 5) {
    await Promise.all(files.slice(i, i + 5).map(([name, id]) => fetchPhoto(name, id)))
  }
}

download().catch(error => {
  console.error(error)
  process.exitCode = 1
})

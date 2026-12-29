import { writeFileSync } from 'node:fs'
import sharp from 'sharp'

import { colors, poppy, radii, space } from '@eventplace/brand'

function variables(values: Record<string, string | number>, prefix = '') {
  return Object.entries(values).map(([key, value]) => {
    const suffix = typeof value === 'number' ? 'px' : ''

    return `  --${prefix}${key}: ${value}${suffix};`
  })
}

const tokens = [...variables(colors), ...variables(space, 'space-'), ...variables(radii, 'radius-')]
writeFileSync('packages/brand/tokens.css', `:root {\n${tokens.join('\n')}\n}\n`)

const flower = `<g transform="rotate(-12 36 36)">
  <path fill="${colors.poppy}" d="${poppy.bloom}"/>
  <path fill="${colors.ink}" d="${poppy.eyes}"/>
  <path stroke="${colors.ink}" stroke-width="4" stroke-linecap="round" fill="none" d="${poppy.smile}"/>
</g>`
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 72 72">${flower}</svg>`
writeFileSync('apps/web/public/mark.svg', svg)

const icon = `<svg xmlns="http://www.w3.org/2000/svg" width="1024" height="1024" viewBox="-12 -12 96 96">
  <rect x="-12" y="-12" width="96" height="96" fill="${colors.sunshine}"/>${flower}
</svg>`
sharp(Buffer.from(icon)).png().toFile('apps/mobile/assets/icon.png')

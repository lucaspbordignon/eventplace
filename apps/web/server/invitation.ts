import { join } from 'node:path'
import sharp from 'sharp'

import { colors, poppy } from '@eventplace/brand'
import { displayDate, photo, priceLabel, type Listing } from '@eventplace/core'

process.env.FONTCONFIG_FILE ||= join(process.cwd(), 'server', 'fonts.conf')

const fonts = join(process.cwd(), '../../node_modules/@expo-google-fonts')
const display = join(fonts, 'bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf')
const body = join(fonts, 'dm-sans/700Bold/DMSans_700Bold.ttf')
const decoration = Buffer.from(`<svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
  <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
    <stop offset="0" stop-color="#09060b" stop-opacity=".35"/>
    <stop offset=".33" stop-color="#09060b" stop-opacity=".16"/>
    <stop offset="1" stop-color="#09060b" stop-opacity=".9"/>
  </linearGradient>
  <path fill="url(#fade)" d="M0 0H1200V630H0Z"/>
  <g transform="translate(960 54) scale(2.5) rotate(14 36 36)">
    <path d="${poppy.bloom}" fill="${colors.sunshine}"/>
    <path d="${poppy.eyes}" fill="${colors.ink}"/>
    <path d="${poppy.smile}" stroke="${colors.ink}" stroke-width="4" stroke-linecap="round" fill="none"/>
  </g>
</svg>`)

function safeText(text: string) {
  return text.replace(/\s+/g, ' ').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
}

function textLayer(text: string, size: number, title = false, width = 1060) {
  const font = title ? `Bricolage Grotesque ExtraBold ${size}` : `DM Sans Bold ${size}`
  return sharp({
    text: {
      text: `<span foreground="${colors.white}">${safeText(text)}</span>`,
      fontfile: title ? display : body, font, width, wrap: 'word-char', rgba: true
    }
  }).png().toBuffer({ resolveWithObject: true })
}

export async function invitation(event: Listing) {
  const info = `${displayDate(event.start)}   •   ${event.city}   •   ${priceLabel(event.price)}`
  const [wordmark, headline, facts] = await Promise.all([
    textLayer('eventplace', 45, true), textLayer(event.title, 96, true), textLayer(info, 35)
  ])
  const title = await sharp(headline.data).resize({ height: 224, withoutEnlargement: true })
    .toBuffer({ resolveWithObject: true })

  return sharp(join(process.cwd(), 'public', photo(event.cover))).resize(1200, 630).composite([
    { input: decoration },
    { input: wordmark.data, left: 64, top: 52 },
    { input: title.data, left: 64, top: 506 - title.info.height },
    { input: facts.data, left: 64, top: 542 }
  ]).png().toBuffer()
}

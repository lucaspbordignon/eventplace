import Link from 'next/link'
import { Sparkles } from 'lucide-react'

import { categoryArt, colors, poppy } from '@eventplace/brand'
import type { Category } from '@eventplace/core'

export function Flower({ size = 40, fill = colors.poppy, className }: { size?: number; fill?: string; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 72 72" aria-hidden className={className}>
      <g transform="rotate(-12 36 36)">
        <path d={poppy.bloom} fill={fill} />
        <path d={poppy.eyes} fill={colors.ink} />
        <path d={poppy.smile} fill="none" stroke={colors.ink} strokeWidth={4} strokeLinecap="round" />
      </g>
    </svg>
  )
}

export function Logo() {
  return (
    <Link className="logo" href="/" aria-label="Eventplace home">
      <Flower /><span className="display">eventplace</span>
    </Link>
  )
}

export function CategoryIcon({ name }: { name: Category | 'All' }) {
  if (name === 'All') return <Sparkles aria-hidden size={19} fill={colors.sunshine} strokeWidth={1.5} />
  const art = categoryArt[name]

  return (
    <svg width="21" height="21" viewBox="0 0 24 24" aria-hidden stroke={colors.ink} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={art.shape} fill={art.fill} />
      {art.lines && <path d={art.lines} fill="none" />}
    </svg>
  )
}

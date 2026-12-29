import type { NextConfig } from 'next'

const config: NextConfig = {
  devIndicators: false,
  transpilePackages: ['@eventplace/core', '@eventplace/brand'],
  images: { unoptimized: true }
}

export default config

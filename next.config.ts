import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  ...(process.env.FAIRHOME_STATIC_EXPORT === '1'
    ? { output: 'export' as const, images: { unoptimized: true } }
    : {}),
  turbopack: { root: process.cwd() },
  experimental: { turbopackFileSystemCacheForDev: false },
}

export default nextConfig

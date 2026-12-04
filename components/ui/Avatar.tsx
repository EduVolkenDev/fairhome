'use client'

import { useState } from 'react'
import { avatarSource } from '@/lib/avatars'
import { getInitials } from '@/lib/utils'

interface AvatarProps {
  avatarId?: string
  name: string
  color?: string
  size?: 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

const sizePx: Record<string, number> = { sm: 28, md: 36, lg: 44, xl: 64 }
const fontPx: Record<string, number> = { sm: 11, md: 13, lg: 15, xl: 20 }

export default function Avatar({ name, color = '#6FAF8E', size = 'md', avatarId }: AvatarProps) {
  const [failedSource, setFailedSource] = useState<string>()
  const src = avatarSource(avatarId)
  const px = sizePx[size]
  const fp = fontPx[size]
  return (
    <div
      style={{
        width: px,
        height: px,
        borderRadius: '999px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 700,
        fontSize: fp,
        flexShrink: 0,
        backgroundColor: color + '28',
        color: color,
        letterSpacing: '-0.02em',
      }}
    >
      {src && src !== failedSource
        ? <img src={src} alt={name} width={px} height={px} style={{ width: px, height: px, objectFit: 'cover', borderRadius: '50%' }} onError={() => setFailedSource(src)} />
        : getInitials(name)}
    </div>
  )
}

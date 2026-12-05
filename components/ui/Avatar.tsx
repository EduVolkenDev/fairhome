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

const sizePx: Record<string, number> = { sm: 40, md: 56, lg: 80, xl: 128 }
const fontPx: Record<string, number> = { sm: 14, md: 18, lg: 26, xl: 40 }

export default function Avatar({ name, color = '#6FAF8E', size = 'md', avatarId, className = '' }: AvatarProps) {
  const [failedSource, setFailedSource] = useState<string>()
  const src = avatarSource(avatarId)
  const px = sizePx[size]
  const fp = fontPx[size]
  return (
    <div className={`fair-avatar fair-avatar-${size} ${className}`}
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
        '--avatar-size': `${px}px`,
      } as React.CSSProperties}
    >
      {src && src !== failedSource
        ? <img src={src} alt={name} width={px} height={px} style={{ width: px, height: px, objectFit: 'contain', borderRadius: '50%' }} onError={() => setFailedSource(src)} />
        : getInitials(name)}
    </div>
  )
}

'use client'

import { avatars } from '@/lib/avatars'

export default function AvatarPicker({ value, onChange, label = 'Escolha um avatar' }: {
  value?: string
  onChange: (id: string | undefined) => void
  label?: string
}) {
  return (
    <fieldset className="premium-avatar-picker" style={{ border: 0, padding: 0, margin: '12px 0', minWidth: 0 }}>
      <legend style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{label}</legend>
      <div className="premium-avatar-grid">
        <button type="button" aria-label="Usar iniciais" aria-pressed={!value} onClick={() => onChange(undefined)} style={{ minHeight: 125, aspectRatio: '1', borderRadius: 12, border: !value ? '2px solid #7059eb' : '1px solid #d1d9d4', background: 'white', fontSize: 12 }}>Iniciais</button>
        {avatars.map(avatar => (
          <button key={avatar.id} type="button" aria-label={`Escolher avatar ${avatar.id.replace('avatar-', '')}`} aria-pressed={value === avatar.id} onClick={() => onChange(avatar.id)} style={{ padding: 4, minHeight: 125, aspectRatio: '1', borderRadius: 12, border: value === avatar.id ? '2px solid #7059eb' : '1px solid #d1d9d4', background: 'white' }}>
            <img src={avatar.src} alt="" width={125} height={125} loading="lazy" style={{ display: 'block', width: '100%', height: 'auto', aspectRatio: '1', objectFit: 'contain' }} />
          </button>
        ))}
      </div>
    </fieldset>
  )
}

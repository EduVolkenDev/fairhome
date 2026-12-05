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
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(76px, 1fr))', gap: 8, maxHeight: 320, overflowY: 'auto', padding: 4 }}>
        <button type="button" aria-label="Usar iniciais" aria-pressed={!value} onClick={() => onChange(undefined)} style={{ minHeight: 48, borderRadius: 12, border: !value ? '2px solid #7059eb' : '1px solid #d1d9d4', background: 'white', fontSize: 12 }}>Iniciais</button>
        {avatars.map(avatar => (
          <button key={avatar.id} type="button" aria-label={`Escolher avatar ${avatar.id.replace('avatar-', '')}`} aria-pressed={value === avatar.id} onClick={() => onChange(avatar.id)} style={{ padding: 2, borderRadius: 12, border: value === avatar.id ? '2px solid #7059eb' : '1px solid #d1d9d4', background: 'white' }}>
            <img src={avatar.src} alt="" width={88} height={88} loading="lazy" style={{ width: '100%', aspectRatio: '1', objectFit: 'contain' }} />
          </button>
        ))}
      </div>
    </fieldset>
  )
}

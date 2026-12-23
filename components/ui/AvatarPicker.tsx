'use client'

import dynamic from 'next/dynamic'
import { useState } from 'react'
import { avatars, avatarSource } from '@/lib/avatars'
import { editableAvatarConfig } from '@/lib/custom-avatar'

const AvatarEditor = dynamic(() => import('./AvatarEditor'), {
  ssr: false,
  loading: () => <p role="status" className="premium-avatar-loading">Abrindo seu editor 3D…</p>,
})
type Collection = 'all' | 'everyday' | 'original'

export default function AvatarPicker({ value, onChange, label = 'Escolha um avatar' }: {
  value?: string
  onChange: (id: string | undefined) => void
  label?: string
}) {
  const [editing,setEditing] = useState(false)
  const [collection,setCollection] = useState<Collection>('all')
  const custom=editableAvatarConfig(value)
  const hasEveryday=avatars.some(avatar=>avatar.id.startsWith('everyday-'))
  const choices=collection==='all'?avatars:avatars.filter(avatar=>collection==='everyday'?avatar.id.startsWith('everyday-'):!avatar.id.startsWith('everyday-'))
  return (
    <fieldset className="premium-avatar-picker" style={{ border: 0, padding: 0, margin: '12px 0', minWidth: 0 }}>
      <legend style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>{label}</legend>
      {editing ? <AvatarEditor value={value} onSave={id=>{setEditing(false);onChange(id)}} onCancel={()=>setEditing(false)} /> : <>
        <button className="premium-avatar-create" type="button" onClick={()=>setEditing(true)} aria-label={custom?'Editar meu avatar':'Criar meu avatar'}>
          {custom ? <img src={avatarSource(value)} alt="" width={82} height={82} /> : <span className="premium-avatar-create-icon" aria-hidden="true">✦</span>}
          <span><strong>{custom?'Editar meu avatar':'Criar meu avatar'}</strong><small>Personalize cabelo, roupa e outros detalhes.</small></span><span aria-hidden="true" className="premium-avatar-create-arrow">›</span>
        </button>
        {hasEveryday && <div className="premium-avatar-collections" role="group" aria-label="Coleções de avatares">
          {([{key:'all',label:'Todos'},{key:'everyday',label:'Cotidianos'},{key:'original',label:'Originais'}] as const).map(item=><button key={item.key} type="button" aria-pressed={collection===item.key} onClick={()=>setCollection(item.key)}>{item.label}</button>)}
        </div>}
        <div className="premium-avatar-grid">
          {collection==='all' && <button type="button" aria-label="Usar iniciais" aria-pressed={!value} onClick={()=>onChange(undefined)} style={{minHeight:125,aspectRatio:'1',borderRadius:12,border:!value?'2px solid #7059eb':'1px solid #d1d9d4',background:'white',fontSize:12}}>Iniciais</button>}
          {choices.map(avatar=>(
            <button key={avatar.id} type="button" aria-label={'label' in avatar ? `Escolher avatar cotidiano ${avatar.id.replace('everyday-', '')}: ${avatar.label}` : `Escolher avatar ${avatar.id.replace('avatar-', '')}`} title={'label' in avatar ? avatar.label : undefined} aria-pressed={value===avatar.id} onClick={()=>onChange(avatar.id)} style={{padding:4,minHeight:125,aspectRatio:'1',borderRadius:12,border:value===avatar.id?'2px solid #7059eb':'1px solid #d1d9d4',background:'white'}}>
              <img src={avatar.src} alt="" width={125} height={125} loading="lazy" style={{display:'block',width:'100%',height:'auto',aspectRatio:'1',objectFit:'contain'}}/>
            </button>
          ))}
        </div>
      </>}
    </fieldset>
  )
}

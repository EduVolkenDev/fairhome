'use client'

import { useEffect, useRef, useState } from 'react'
import {
  type AvatarConfig, type ConfigKey, editableAvatarConfig, defaultAvatar, encodeCustomAvatar,
  skinTones, hairStyles, hairColors, beardStyles, glassesStyles, outfitStyles,
  shirtColors, trouserColors, bodyStyles,
} from '@/lib/custom-avatar'
import { createAvatarRenderer } from '@/lib/avatar-renderer'

type Option = string | { readonly name: string; readonly color: string }
const fields: ReadonlyArray<{ key: ConfigKey; label: string; options: readonly Option[] }> = [
  { key: 'skin', label: 'Tom de pele', options: skinTones },
  { key: 'body', label: 'Tipo físico', options: bodyStyles },
  { key: 'hair', label: 'Cabelo', options: hairStyles },
  { key: 'hairColor', label: 'Cor do cabelo', options: hairColors },
  { key: 'beard', label: 'Barba', options: beardStyles },
  { key: 'glasses', label: 'Óculos', options: glassesStyles },
  { key: 'outfit', label: 'Roupa', options: outfitStyles },
  { key: 'shirtColor', label: 'Cor da roupa', options: shirtColors },
  { key: 'trouserColor', label: 'Cor da calça', options: trouserColors },
]

export default function AvatarEditor({ value, onSave, onCancel }: {
  value?: string
  onSave: (id: string) => void
  onCancel: () => void
}) {
  const [config, setConfig] = useState<AvatarConfig>(() => editableAvatarConfig(value) ?? {...defaultAvatar})
  const [angle, setAngle] = useState(-.16)
  const [ready, setReady] = useState(false)
  const [error, setError] = useState('')
  const canvas = useRef<HTMLCanvasElement>(null)
  const engine = useRef<ReturnType<typeof createAvatarRenderer> | null>(null)

  useEffect(() => {
    const node = canvas.current
    if (!node) return
    try {
      engine.current = createAvatarRenderer(node)
      setReady(true)
    } catch {
      setError('O editor 3D não está disponível neste navegador. Você ainda pode escolher um avatar da coleção ou usar suas iniciais.')
    }
    const lost = (event: Event) => {
      event.preventDefault()
      setReady(false)
      setError('A prévia 3D foi interrompida. Volte à coleção e abra o editor novamente.')
    }
    node.addEventListener('webglcontextlost', lost)
    return () => {
      node.removeEventListener('webglcontextlost',lost)
      engine.current?.dispose()
      engine.current = null
    }
  }, [])

  useEffect(() => {
    if (!ready || !engine.current) return
    try { engine.current.render(config,angle) }
    catch {
      setReady(false)
      setError('Não conseguimos mostrar o avatar 3D. Volte à coleção e tente novamente.')
    }
  }, [config, angle, ready])

  function save() {
    if (!engine.current || !ready) return
    try {
      const id = encodeCustomAvatar(config, engine.current.snapshot(config))
      onSave(id)
    } catch {
      setError('Não foi possível guardar a imagem do avatar. Suas escolhas continuam aqui; tente salvar de novo.')
      engine.current?.render(config,angle)
    }
  }
  return <section className="premium-avatar-editor" aria-label="Editor de avatar 3D">
    <div className="premium-avatar-editor-heading">
      <div><span>DO SEU JEITO</span><h3>{editableAvatarConfig(value) ? 'Editar meu avatar' : 'Criar meu avatar'}</h3></div>
      <button className="avatar-editor-secondary" type="button" onClick={onCancel}>Voltar à coleção</button>
    </div>
    <div className="premium-avatar-editor-layout">
      <div className="premium-avatar-preview">
        <div className="premium-avatar-preview-stage">
          <canvas ref={canvas} width={320} height={320} aria-label="Prévia do personagem em 3D" role="img" />
          {!ready && !error && <span role="status">Preparando seu avatar…</span>}
        </div>
        <div className="premium-avatar-rotate" aria-label="Ângulo da prévia">
          <button aria-label="Girar avatar para esquerda" type="button" onClick={()=>setAngle(a=>a-.4)} disabled={!ready}>↶</button>
          <button type="button" onClick={()=>setAngle(-.16)} disabled={!ready}>De frente</button>
          <button aria-label="Girar avatar para direita" type="button" onClick={()=>setAngle(a=>a+.4)} disabled={!ready}>↷</button>
        </div>
        <p>Seu avatar é criado neste dispositivo, sem enviar suas escolhas a um servidor.</p>
      </div>
      <div className="premium-avatar-editor-controls">
        {fields.map(field => {
          const current=field.options[config[field.key]]
          return <label key={field.key} className="premium-avatar-option">
            <span>{field.label}</span>
            <span className="premium-avatar-select">
              {typeof current !== 'string' && <i aria-hidden="true" style={{backgroundColor:current.color}} />}
              <select value={config[field.key]} onChange={event=>setConfig(prev=>({...prev,[field.key]:Number(event.target.value)}))}>
                {field.options.map((option,i)=><option key={i} value={i}>{typeof option==='string'?option:option.name}</option>)}
              </select>
            </span>
          </label>
        })}
        <button className="avatar-editor-secondary premium-avatar-reset" type="button" onClick={()=>{setConfig({...defaultAvatar});setAngle(-.16);if(ready)setError('')}}>Restaurar aparência inicial</button>
      </div>
    </div>
    {error && <p className="premium-avatar-error" role="alert">{error}</p>}
    <div className="premium-avatar-editor-actions">
      <button type="button" className="avatar-editor-secondary" onClick={onCancel}>Cancelar</button>
      <button type="button" className="fair-primary fair-small" onClick={save} disabled={!ready}>Salvar avatar personalizado</button>
    </div>
  </section>
}

'use client'

import { useState } from 'react'
import BottomNav from '@/components/layout/BottomNav'
import Header from '@/components/layout/Header'
import AvatarPicker from '@/components/ui/AvatarPicker'
import Avatar from '@/components/ui/Avatar'
import Button from '@/components/ui/Button'
import Modal from '@/components/ui/Modal'
import { useAppState } from '@/lib/use-app-state'

export default function MembersPage() {
  const { state, setState } = useAppState()
  const [showAdd, setShowAdd] = useState(false)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [avatarId, setAvatarId] = useState<string>()
  const [editingAvatar, setEditingAvatar] = useState<string | null>(null)
  const pending = state.assignments.filter(a => a.status === 'pending')
  const total = state.assignments.reduce((sum, a) => sum + a.points, 0)
  const addMember = () => {
    if (!name.trim()) return
    const member = { id: `member-${Date.now()}`, houseId: state.house.id, displayName: name.trim(), email: email.trim() || undefined, avatarId, avatarColor: ['#9b87e8','#68bba9','#edb587','#91b6e2'][state.members.length % 4], role: 'member' as const, createdAt: new Date().toISOString() }
    setState(prev => ({...prev,members:[...prev.members,member],weeklyBalance:[...prev.weeklyBalance,{memberId:member.id,weekPoints:0,totalPoints:0}]}))
    setName('');setEmail('');setAvatarId(undefined);setShowAdd(false)
  }
  return <div className="app-shell premium-members">
    <Header title="Quem faz a casa acontecer." subtitle={`${state.house.name} · Cada pessoa, uma parte do cuidado`} action={<button className="fair-primary fair-small" type="button" aria-label="Adicionar morador" onClick={()=>setShowAdd(true)}>Adicionar morador</button>} />
    <main className="premium-content has-bottom-nav">
      <section className="premium-section-intro"><div><p className="fair-kicker">CONEXÕES QUE VIRAM CUIDADO</p><h2>Uma casa.<br /><em>Muitas personalidades.</em></h2><p>Conheça o ritmo de cada pessoa e construa uma rotina que funcione para todos.</p></div><div className="premium-mini-stats"><div><strong>{state.members.length.toString().padStart(2,'0')}</strong><span>pessoas na casa</span></div><div><strong>{pending.length.toString().padStart(2,'0')}</strong><span>cuidados pela frente</span></div><div><strong>{state.assignments.filter(a=>a.status==='done').length.toString().padStart(2,'0')}</strong><span>cuidados concluídos</span></div></div></section>
      <div className="premium-member-grid">{state.members.map(member=>{
        const assignments=state.assignments.filter(a=>a.memberId===member.id)
        const done=assignments.filter(a=>a.status==='done').length
        const points=assignments.reduce((sum,a)=>sum+a.points,0)
        const share=total ? Math.round(points/total*100) : 0
        return <article className="premium-member-card" key={member.id} style={{'--member-color':member.avatarColor} as React.CSSProperties}>
          <div className="premium-member-topline"><span>{member.role==='admin'?'Administrador':'Morador'}</span><span>{share}% do cuidado</span></div>
          <div className="premium-member-portrait"><Avatar name={member.displayName} avatarId={member.avatarId} color={member.avatarColor} size="xl" /></div>
          <h3>{member.displayName}</h3><p className="premium-member-email">{member.email || 'Parte da nossa casa'}</p>
          <button type="button" className="premium-text-button" onClick={()=>setEditingAvatar(member.id)}>Alterar avatar de {member.displayName}</button>
          <div className="premium-member-divider" /><div className="premium-member-numbers"><div><strong>{done}<small>/{assignments.length}</small></strong><span>cuidados feitos</span></div><div><strong>{points}</strong><span>pontos atribuídos</span></div></div>
          <div className="premium-thin-progress"><span style={{width:`${assignments.length ? done/assignments.length*100 : 0}%`}} /></div>
          <p className="premium-member-foot">{assignments.length-done} {assignments.length-done===1?'cuidado pendente':'cuidados pendentes'}</p>
        </article>
      })}<button type="button" className="premium-add-person" onClick={()=>setShowAdd(true)}><span aria-hidden="true">+</span><strong>Mais alguém na casa?</strong><p>O cuidado fica melhor quando é compartilhado.</p><small>Adicionar uma pessoa</small></button></div>
      <section className="premium-context-note"><span aria-hidden="true">✦</span><div><h2>Diferentes rotinas. O mesmo lar.</h2><p>Os pontos ajudam a comparar o esforço de cada tarefa. Confira o equilíbrio antes de redistribuir o cuidado.</p></div><a href="/balance">Ver equilíbrio</a></section>
    </main>
    {showAdd && <Modal title="Uma nova pessoa na casa" onClose={()=>setShowAdd(false)}><form onSubmit={event=>{event.preventDefault();addMember()}}><div className="premium-form-fields"><label>Nome do morador<input value={name} onChange={event=>setName(event.target.value)} autoFocus placeholder="Nome do morador" required maxLength={60} /></label><label>E-mail <span>(opcional)</span><input value={email} onChange={event=>setEmail(event.target.value)} type="email" placeholder="E-mail (opcional)" /></label></div><AvatarPicker value={avatarId} onChange={setAvatarId} /><Button type="submit" fullWidth size="lg" disabled={!name.trim()}>Adicionar morador</Button></form></Modal>}
    {editingAvatar && <Modal title={`O avatar de ${state.members.find(m=>m.id===editingAvatar)?.displayName}`} onClose={()=>setEditingAvatar(null)}><AvatarPicker value={state.members.find(m=>m.id===editingAvatar)?.avatarId} onChange={id=>{setState(prev=>({...prev,members:prev.members.map(m=>m.id===editingAvatar?{...m,avatarId:id}:m)}));setEditingAvatar(null)}} /></Modal>}
    <BottomNav />
  </div>
}

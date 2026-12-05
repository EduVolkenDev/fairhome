'use client'

import { useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import BottomNav from '@/components/layout/BottomNav'
import Avatar from '@/components/ui/Avatar'
import { useAppState } from '@/lib/use-app-state'
import { formatDate } from '@/lib/utils'
import { getTaskVisual } from '@/lib/task-visuals'
import type { TaskAssignment } from '@/types'

function groupByDate(assignments: TaskAssignment[]) {
  const groups: Record<string, TaskAssignment[]> = {}
  for (const a of assignments) (groups[a.dueDate] ??= []).push(a)
  return groups
}

export default function DashboardPage() {
  const { state, setState } = useAppState()
  const [activeTab, setActiveTab] = useState<'upcoming' | 'all'>('upcoming')
  const [memberFilter,setMemberFilter]=useState('all')
  const [shortOnly,setShortOnly]=useState(false)
  const [pendingOnly,setPendingOnly]=useState(false)
  const { house, members, tasks, assignments } = state
  const today = new Date().toISOString().split('T')[0]
  const toggleDone = (id: string) => setState(prev => ({ ...prev, assignments: prev.assignments.map(a => a.id === id ? { ...a, status: a.status === 'done' ? 'pending' : 'done', completedAt: a.status === 'done' ? undefined : new Date().toISOString() } : a) }))
  const weekDone=assignments.filter(a=>a.status==='done').length
  const weekTotal=assignments.length
  const weekProgress=weekTotal>0?Math.round(weekDone/weekTotal*100):0
  const nextAssignment=[...assignments].filter(a=>a.status==='pending').sort((a,b)=>a.dueDate.localeCompare(b.dueDate))[0]
  const nextTask=tasks.find(t=>t.id===nextAssignment?.taskId)
  const nextMember=members.find(m=>m.id===nextAssignment?.memberId)
  const grouped=groupByDate(assignments.filter(a=>(activeTab==='all'||a.dueDate>=today)&&(memberFilter==='all'||a.memberId===memberFilter)&&(!pendingOnly||a.status==='pending')&&(!shortOnly||(tasks.find(t=>t.id===a.taskId)?.estimatedMinutes??Infinity)<=15)))
  const dates=Object.keys(grouped).sort()
  return <div className="app-shell fair-dashboard">
    <header className="fair-dashboard-header"><div><p className="fair-kicker">{house.name}</p><h1>Seu dia, mais leve.</h1><p className="premium-header-subtitle">Um lugar para viver. Uma rotina para compartilhar.</p></div><Link href="/members" aria-label="Ver moradores" className="fair-member-stack">{members.slice(0,4).map(m=><Avatar key={m.id} name={m.displayName} avatarId={m.avatarId} color={m.avatarColor} size="md" />)}</Link></header>
    <main className="has-bottom-nav fair-dashboard-content">
      <section className="fair-dashboard-hero"><p className="fair-kicker">UM CUIDADO DE CADA VEZ</p><h2>Um lar mais leve.<br /><em>Juntos.</em></h2><p className="premium-hero-description">O melhor da casa é ter tempo para aproveitar.</p><Image src="/assets/tasks/living-room.webp" width={600} height={430} alt="Sala organizada e pronta para aproveitar" priority /><Link className="fair-primary" href="/tasks">Cuidar da casa</Link></section>
      <section className="fair-week-card" aria-label="Progresso da semana"><div className="fair-week-heading"><div><p className="fair-kicker">NOSSO PROGRESSO</p><h2>{weekDone}<span> / {weekTotal} cuidados feitos</span></h2></div><strong>{weekProgress}%</strong></div><div className="fair-week-progress" role="progressbar" aria-label="Tarefas concluídas" aria-valuenow={weekProgress} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${weekProgress}%`}} /></div><p className="premium-progress-caption">{weekTotal-weekDone} cuidados pela frente. Cada um faz diferença.</p><div className="fair-member-points">{members.map(m=><div key={m.id}><Avatar name={m.displayName} avatarId={m.avatarId} color={m.avatarColor} size="sm" /><span>{m.displayName}<strong>{assignments.filter(a=>a.memberId===m.id).reduce((s,a)=>s+a.points,0)} pts</strong></span></div>)}</div><Link href="/balance" className="premium-text-button">Entender o equilíbrio da casa</Link></section>
      <section className="premium-next-care"><div className="premium-next-care-copy"><p className="fair-kicker">SEU PRÓXIMO PEQUENO AVANÇO</p><h2>{nextTask?.name??'Tudo cuidado. Aproveite a casa.'}</h2><p>{nextTask?`${nextTask.estimatedMinutes} minutos de cuidado · ${nextMember?.displayName??'Responsável a definir'}`:'Nenhuma tarefa pendente por aqui.'}</p></div>{nextTask&&<>{getTaskVisual(nextTask).asset && <Image src={`/assets/tasks/${getTaskVisual(nextTask).asset}`} width={130} height={110} alt="" />}<Link href={`/tasks?task=${encodeURIComponent(nextTask.id)}`} className="fair-secondary">Começar este cuidado</Link></>}</section>
      <section className="premium-agenda-heading"><div><p className="fair-kicker">O RITMO DA CASA</p><h2>Uma rotina que cabe na vida.</h2></div><div className="fair-dashboard-tabs" role="group" aria-label="Período das tarefas">{([{key:'upcoming',label:'Próximas'},{key:'all',label:'Semana toda'}] as const).map(tab=><button key={tab.key} type="button" aria-pressed={activeTab===tab.key} onClick={()=>setActiveTab(tab.key)}>{tab.label}</button>)}</div></section>
      <div className="premium-agenda-filters"><label><span>Responsável</span><select aria-label="Filtrar por morador" value={memberFilter} onChange={e=>setMemberFilter(e.target.value)}><option value="all">Todos os moradores</option>{members.map(m=><option value={m.id} key={m.id}>{m.displayName}</option>)}</select></label><button type="button" aria-pressed={shortOnly} onClick={()=>setShortOnly(!shortOnly)}>Tenho até 15 minutos</button><button type="button" aria-pressed={pendingOnly} onClick={()=>setPendingOnly(!pendingOnly)}>Só pendentes</button><span>{Object.values(grouped).flat().length} cuidados na seleção</span></div>
      <div className="premium-agenda-grid">{!dates.length&&<section className="fair-empty"><h2>Nenhum cuidado nesta seleção.</h2><p>Experimente outro período ou responsável.</p><button type="button" className="premium-text-button" onClick={()=>{setActiveTab('all');setMemberFilter('all');setPendingOnly(false);setShortOnly(false)}}>Mostrar toda a rotina</button></section>}{dates.map(date=><section className="fair-day-group" key={date}><h2>{formatDate(date)}<span>{grouped[date].filter(a=>a.status==='done').length}/{grouped[date].length}</span></h2><div>{grouped[date].map(a=>{
        const task=tasks.find(t=>t.id===a.taskId)
        const member=members.find(m=>m.id===a.memberId)
        if(!task||!member)return null
        const visual=getTaskVisual(task),done=a.status==='done'
        return <article className={`fair-dashboard-task ${done?'is-done':''}`} key={a.id} style={{background:visual.background}}><div className="fair-dashboard-task-main">{visual.asset&&<Image src={`/assets/tasks/${visual.asset}`} width={112} height={112} alt="" />}<div><Link className="premium-task-title" href={`/tasks?task=${encodeURIComponent(task.id)}`}><h3>{task.name}</h3></Link><p>{task.estimatedMinutes} min · {task.weight} {task.weight===1?'ponto':'pontos'}</p><div className="fair-task-owner"><Avatar name={member.displayName} avatarId={member.avatarId} color={member.avatarColor} size="sm" /><span>{member.displayName}</span></div></div></div><button type="button" aria-label={`${done?'Reabrir':'Marcar como concluída'}: ${task.name}`} aria-pressed={done} onClick={()=>toggleDone(a.id)}><span aria-hidden="true">{done?'✓':'○'}</span>{done?'Concluída · Reabrir':'Concluir cuidado'}</button></article>
      })}</div></section>)}</div>
    </main><BottomNav /></div>
}

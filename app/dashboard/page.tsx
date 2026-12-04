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
  const { house, members, tasks, assignments } = state
  const today = new Date().toISOString().split('T')[0]
  const toggleDone = (id: string) => setState(prev => ({ ...prev, assignments: prev.assignments.map(a => a.id === id ? { ...a, status: a.status === 'done' ? 'pending' : 'done', completedAt: a.status === 'done' ? undefined : new Date().toISOString() } : a) }))
  const weekDone = assignments.filter(a => a.status === 'done').length
  const weekTotal = assignments.length
  const weekProgress = weekTotal > 0 ? Math.round(weekDone / weekTotal * 100) : 0
  const grouped = groupByDate(activeTab === 'upcoming' ? assignments.filter(a => a.dueDate >= today) : assignments)
  const sortedDates = Object.keys(grouped).sort()

  return (
    <div className="app-shell fair-dashboard">
      <header className="fair-dashboard-header"><Link href="/" className="fair-wordmark">Fair Home <span aria-hidden="true">♥</span><small>{house.name}</small></Link><Link href="/members" aria-label="Ver moradores" className="fair-member-stack">{members.slice(0,4).map(m => <Avatar key={m.id} name={m.displayName} avatarId={m.avatarId} color={m.avatarColor} size="md" />)}</Link></header>
      <div className="has-bottom-nav fair-dashboard-content">
        <section className="fair-dashboard-hero"><p className="fair-kicker">UM CUIDADO DE CADA VEZ</p><h1>Um lar mais leve.<br /><em>Juntos.</em></h1><Image src="/assets/tasks/living-room.webp" width={400} height={270} alt="Sala organizada e pronta para aproveitar" priority /><Link className="fair-primary" href="/tasks">Cuidar da casa</Link></section>
        <section className="fair-week-card" aria-label="Progresso da semana"><div className="fair-week-heading"><div><p className="fair-kicker">ESTA SEMANA</p><h2>{weekDone}<span> / {weekTotal} cuidados feitos</span></h2></div><strong>{weekProgress}%</strong></div><div className="fair-week-progress" role="progressbar" aria-label="Tarefas concluídas" aria-valuenow={weekProgress} aria-valuemin={0} aria-valuemax={100}><span style={{width:`${weekProgress}%`}} /></div><div className="fair-member-points">{members.map(member => <div key={member.id}><Avatar name={member.displayName} avatarId={member.avatarId} color={member.avatarColor} size="sm" /><span>{member.displayName}<strong>{assignments.filter(a=>a.memberId===member.id).reduce((sum,a)=>sum+a.points,0)} pts</strong></span></div>)}</div></section>
        <div className="fair-dashboard-tabs" role="group" aria-label="Período das tarefas">{([{key:'upcoming',label:'Próximas'},{key:'all',label:'Semana toda'}] as const).map(tab=><button key={tab.key} type="button" aria-pressed={activeTab===tab.key} onClick={()=>setActiveTab(tab.key)}>{tab.label}</button>)}</div>
        {sortedDates.length === 0 && <section className="fair-empty"><h2>Tudo em dia!</h2><p>Nenhuma tarefa neste período.</p><Link href="/tasks">Ver as tarefas da casa</Link></section>}
        {sortedDates.map(date=><section key={date} className="fair-day-group"><h2>{formatDate(date)}<span>{grouped[date].filter(a=>a.status==='done').length}/{grouped[date].length}</span></h2><div>{grouped[date].map(assignment=>{
          const task=tasks.find(item=>item.id===assignment.taskId)
          const member=members.find(item=>item.id===assignment.memberId)
          if(!task||!member)return null
          const visual=getTaskVisual(task)
          const done=assignment.status==='done'
          return <article className={`fair-dashboard-task ${done?'is-done':''}`} key={assignment.id} style={{background:visual.background}}><div className="fair-dashboard-task-main">{visual.asset && <Image src={`/assets/tasks/${visual.asset}`} width={88} height={88} alt="" />}<div><h3>{task.name}</h3><p>{task.estimatedMinutes} min · {task.weight} {task.weight===1?'ponto':'pontos'}</p><div className="fair-task-owner"><Avatar name={member.displayName} avatarId={member.avatarId} color={member.avatarColor} size="sm" /><span>{member.displayName}</span></div></div></div><button type="button" aria-label={`${done?'Reabrir':'Marcar como concluída'}: ${task.name}`} aria-pressed={done} onClick={()=>toggleDone(assignment.id)}><span aria-hidden="true">{done?'✓':'○'}</span>{done?'Concluída · Reabrir':'Concluir cuidado'}</button></article>
        })}</div></section>)}
      </div>
      <BottomNav />
    </div>
  )
}

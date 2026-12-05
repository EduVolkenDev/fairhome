'use client'

import { useState } from 'react'
import Header from '@/components/layout/Header'
import BottomNav from '@/components/layout/BottomNav'
import Avatar from '@/components/ui/Avatar'
import { rebalancePending } from '@/lib/app-state'
import { useAppState } from '@/lib/use-app-state'

export default function BalancePage() {
  const {state,setState}=useAppState()
  const [rebalanced,setRebalanced]=useState(false)
  const members=state.members.map(member=>{
    const assignments=state.assignments.filter(a=>a.memberId===member.id)
    return {...member,points:assignments.reduce((s,a)=>s+a.points,0),done:assignments.filter(a=>a.status==='done').reduce((s,a)=>s+a.points,0),pending:assignments.filter(a=>a.status==='pending').reduce((s,a)=>s+a.points,0),count:assignments.length}
  })
  const total=members.reduce((s,m)=>s+m.points,0)
  const completed=members.reduce((s,m)=>s+m.done,0)
  const average=members.length ? total/members.length : 0
  const deviation=members.length&&total ? members.reduce((s,m)=>s+Math.abs(m.points-average),0)/(2*total) : 0
  const score=total?Math.round((1-deviation)*100):0
  const max=Math.max(1,...members.map(m=>m.points))
  const lightest=[...members].sort((a,b)=>a.points-b.points)[0]
  const pending=state.assignments.filter(a=>a.status==='pending')
  let angle=0
  const slices=members.map(m=>{const start=angle;angle+=total?m.points/total*100:0;return `${m.avatarColor} ${start}% ${angle}%`}).join(',')
  const days=Array.from({length:7},(_,i)=>{const date=new Date();date.setDate(date.getDate()-6+i);const key=date.toLocaleDateString('en-CA');return {key,label:date.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.',''),points:state.assignments.filter(a=>a.status==='done'&&a.completedAt&&new Date(a.completedAt).toLocaleDateString('en-CA')===key).reduce((sum,a)=>sum+a.points,0)}})
  const maxDay=Math.max(1,...days.map(day=>day.points))
  return <div className="app-shell premium-balance"><Header title="Equilíbrio é um cuidado coletivo." subtitle="Entenda o esforço. Compartilhe melhor." />
    <main className="premium-content has-bottom-nav">
      <section className="premium-section-intro"><div><p className="fair-kicker">CLAREZA PARA DIVIDIR MELHOR</p><h2>O esforço de cada um.<br /><em>O equilíbrio de todos.</em></h2><p>Uma tarefa de cinco minutos não pesa como uma limpeza completa. Veja os pontos de esforço da rotina atual.</p></div><div className="premium-score"><strong>{score}<small>/100</small></strong><span>{!total?'Sua rotina começa aqui':score>=90?'Uma divisão em harmonia':'Espaço para equilibrar'}</span><p>Índice de distribuição dos pontos</p></div></section>
      <div className="premium-balance-grid">
        <section className="premium-panel premium-distribution"><div className="premium-panel-heading"><div><p className="fair-kicker">CUIDADO COMPARTILHADO</p><h2>O peso de cada parte</h2></div><span>{total} pontos</span></div><div className="premium-distribution-body"><div className="premium-donut" role="img" aria-label={`Distribuição de ${total} pontos entre ${members.length} moradores`} style={{background:total?`conic-gradient(${slices})`:'#e9e4f2'}}><div><strong>{members.length}</strong><span>pessoas, um lar</span></div></div><div className="premium-distribution-legend">{members.map(m=><div key={m.id}><Avatar name={m.displayName} avatarId={m.avatarId} color={m.avatarColor} size="md" /><span>{m.displayName}<small>{m.count} cuidados</small></span><strong>{total?Math.round(m.points/total*100):0}%</strong></div>)}</div></div></section>
        <section className="premium-panel premium-insight"><p className="fair-kicker">UM PRÓXIMO PASSO POSSÍVEL</p><span className="premium-insight-star" aria-hidden="true">✦</span><h2>{!members.length?'Convide sua casa para participar.':score>=90?'O cuidado está bem distribuído.':`${lightest?.displayName} pode assumir um pouco mais da rotina.`}</h2><p>Redistribua as tarefas pendentes para aproximar os pontos de esforço entre os moradores. Tudo que já foi concluído permanece com quem fez.</p><button className="fair-primary" type="button" disabled={!pending.length||!members.length} onClick={()=>{setState(rebalancePending);setRebalanced(true)}}>Equilibrar tarefas pendentes</button>{rebalanced&&<p className="premium-success" role="status">Tarefas pendentes redistribuídas. Cuidados concluídos preservados.</p>}<small>Considera os pontos de toda a rotina cadastrada.</small></section>
        <section className="premium-panel premium-workload"><div className="premium-panel-heading"><div><p className="fair-kicker">CADA CONTRIBUIÇÃO CONTA</p><h2>O ritmo dos moradores</h2></div><span>Rotina atual</span></div><div className="premium-workload-list">{members.map(m=><div key={m.id}><div><Avatar name={m.displayName} avatarId={m.avatarId} color={m.avatarColor} size="lg" /><span><strong>{m.displayName}</strong><small>{m.done} pontos feitos · {m.pending} pendentes</small></span><b>{m.points}<small> pts</small></b></div><div className="premium-workload-bar"><span style={{width:`${m.done/max*100}%`,background:m.avatarColor}} /><span style={{width:`${m.pending/max*100}%`,background:m.avatarColor,opacity:.3}} /></div></div>)}</div><p className="premium-chart-note">Cor sólida: concluído · Cor suave: pendente</p></section>
        <section className="premium-panel premium-activity"><div className="premium-panel-heading"><div><p className="fair-kicker">OS PEQUENOS AVANÇOS</p><h2>Cuidado em movimento</h2></div><span>Últimos 7 dias</span></div><div className="premium-activity-bars">{days.map(day=><div key={day.key}><strong>{day.points}</strong><div><span style={{height:`${day.points/maxDay*100}%`}} /></div><small>{day.label}</small></div>)}</div><p className="premium-chart-note">Pontos de tarefas concluídas, pela data registrada. Sem estimativas de semanas anteriores.</p></section>
      </div><section className="premium-context-note"><span aria-hidden="true">◈</span><div><h2>{completed} pontos de cuidado já realizados.</h2><p>O índice compara a distribuição dos pontos cadastrados. Converse com a casa sobre disponibilidade e preferências antes de ajustar a rotina.</p></div></section>
    </main><BottomNav /></div>
}

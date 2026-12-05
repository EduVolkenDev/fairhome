'use client'

import Image from 'next/image'
import { useCallback, useEffect, useRef, useState } from 'react'
import { getTaskVisual, type TaskVisual } from '@/lib/task-visuals'
import Avatar from '@/components/ui/Avatar'
import type { Member, Task, TaskAssignment } from '@/types'

interface TaskAmbientPagerProps {
  tasks: Task[]
  assignments: TaskAssignment[]
  members: Member[]
  onToggle: (assignmentId: string) => void
  onManage: () => void
}

function TaskArt({ theme }: { theme: TaskVisual }) {
  const [isMissing, setIsMissing] = useState(false)
  return (
    <div className="fair-task-artbox" aria-hidden="true">
      <div className="fair-task-aura" style={{ background: theme.accent }} />
      {theme.asset && !isMissing
        ? <img className="fair-task-art" src={`/assets/tasks/${theme.asset}`} alt="" draggable={false} onError={() => setIsMissing(true)} />
        : <div className="fair-task-art-fallback" style={{ color: theme.accent }}>{theme.symbol}</div>}
    </div>
  )
}

function TaskScene({
  task, assignments, members, onToggle, onManage, position, total, isLeaving, hasNext, onNext,
}: {
  task: Task
  assignments: TaskAssignment[]
  members: Member[]
  onToggle: (id: string) => void
  onManage: () => void
  position: number
  total: number
  isLeaving: boolean
  hasNext: boolean
  onNext: () => void
}) {
  const theme = getTaskVisual(task)
  const assignment = assignments.find(item => item.taskId === task.id && item.status === 'pending') ??
    assignments.find(item => item.taskId === task.id)
  const person = members.find(member => member.id === assignment?.memberId)
  const complete = assignment?.status === 'done'
  const date = assignment?.dueDate
  const dueLabel = date ? new Date(date + 'T12:00:00').toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' }) : task.frequency
  return (
    <section className={`fair-task-scene ${isLeaving ? 'fair-scene-leaving' : 'fair-scene-entering'}`} style={{ background: theme.background }} aria-label={`${position} de ${total}: ${task.name}`} aria-hidden={isLeaving} inert={isLeaving}>
      <div className="fair-task-topbar">
        <div className="fair-task-logo">Fair Home <span aria-hidden="true">♥</span><small>Nossa casa, mais leve</small></div>
        <button className="fair-task-manage" type="button" onClick={onManage} aria-label="Gerenciar tarefas">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3.5V5m0 14v1.5M20.5 12H19M5 12H3.5m14.55-6.05-1.06 1.06m-9.98 9.98-1.06 1.06m12.1 0-1.06-1.06M7.01 7.01 5.95 5.95" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/><circle cx="12" cy="12" r="4.2" stroke="currentColor" strokeWidth="2"/></svg>
        </button>
      </div>

      <div className="fair-task-heading">
        <span className="fair-task-eyebrow" style={{ color: theme.accent }}>TAREFA {position.toString().padStart(2, '0')} <span className="fair-task-separator">/ {total.toString().padStart(2, '0')}</span></span>
        <h1>{task.name}</h1>
        <p>Um cuidado de cada vez.</p>
      </div>

      <TaskArt theme={theme} />

      {hasNext && (
        <button type="button" onClick={onNext} className="fair-task-next" aria-label="Próxima tarefa abaixo" title="Próxima tarefa">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 4v16m-7-7 7 7 7-7" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
          <span>DESÇA</span>
        </button>
      )}

      <div className="fair-task-bottom-content">
        <div className="fair-task-glass">
          <div className="fair-task-row">
            <div className="fair-task-person">
              <Avatar name={person?.displayName ?? "A definir"} color={person?.avatarColor ?? theme.accent} avatarId={person?.avatarId} size="lg" />
              <div><small>Responsável</small><strong>{person?.displayName || 'A definir'}</strong></div>
            </div>
            <div className="fair-task-date"><small>{assignment ? 'Programada' : 'Frequência'}</small><strong>{dueLabel}</strong></div>
          </div>
          <div className="fair-task-meta">
            <span>{task.estimatedMinutes} min estimados</span>
            <span className="fair-task-meta-dot">·</span>
            <span>{task.area}</span>
            <span className="fair-task-meta-dot">·</span>
            <span>{task.weight} {task.weight === 1 ? 'ponto' : 'pontos'}</span>
          </div>
          <button
            type="button"
            className="fair-task-complete"
            disabled={!assignment}
            onClick={() => assignment && onToggle(assignment.id)}
            aria-pressed={complete}
          >
            <span className="fair-task-check" aria-hidden="true">✓</span>
            <span>{!assignment ? 'Aguardando distribuição' : complete ? 'Concluída · Reabrir' : 'Marcar como concluída'}</span>
          </button>
        </div>
        <div className="fair-task-progress" aria-label={`Tarefa ${position} de ${total}`}>
          <span>Deslize para {hasNext ? 'a próxima tarefa' : 'voltar'}</span>
          <div className="fair-task-dots">{Array.from({length: Math.min(total, 7)}, (_, i) => <span key={i} className={Math.min(Math.floor((position - 1) / Math.max(1, total / 7)), 6) === i ? 'active' : ''} />)}</div>
        </div>
      </div>
    </section>
  )
}

export default function TaskAmbientPager({ tasks, assignments, members, onToggle, onManage }: TaskAmbientPagerProps) {
  const [search, setSearch] = useState('')
  const [area, setArea] = useState('Todas')
  const selectedDeepLink = useRef<string | null>(null)
  const [index, setIndex] = useState(0)
  const [previousIndex, setPreviousIndex] = useState<number | null>(null)
  const indexRef = useRef(0)
  const touchStart = useRef<number | null>(null)
  const lockedUntil = useRef(0)
  const wheelAccum = useRef(0)
  const timeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const root = useRef<HTMLDivElement>(null)

  const move = useCallback((direction: number) => {
    if (Date.now() < lockedUntil.current) return
    const next = Math.max(0, Math.min(tasks.length - 1, indexRef.current + direction))
    if (next === indexRef.current) return
    lockedUntil.current = Date.now() + 950
    wheelAccum.current = 0
    setPreviousIndex(indexRef.current)
    indexRef.current = next
    setIndex(next)
    if (timeout.current) clearTimeout(timeout.current)
    timeout.current = setTimeout(() => setPreviousIndex(null), 870)
  }, [tasks.length])

  const select = useCallback((next: number) => {
    if (next < 0 || next >= tasks.length) return
    if (timeout.current) clearTimeout(timeout.current)
    lockedUntil.current = 0
    wheelAccum.current = 0
    setPreviousIndex(null)
    indexRef.current = next
    setIndex(next)
  }, [tasks.length])

  useEffect(() => {
    const id = new URLSearchParams(window.location.search).get('task')
    if (!id || selectedDeepLink.current === id) return
    const next = tasks.findIndex(task => task.id === id)
    if (next < 0) return
    const frame = requestAnimationFrame(() => { selectedDeepLink.current = id; select(next) })
    return () => cancelAnimationFrame(frame)
  }, [tasks, select])

  useEffect(() => {
    const element = root.current
    if (!element) return
    const onWheel = (event: WheelEvent) => {
      event.preventDefault()
      if (Date.now() < lockedUntil.current) return
      wheelAccum.current += event.deltaY
      if (Math.abs(wheelAccum.current) >= 55) move(wheelAccum.current > 0 ? 1 : -1)
    }
    element.addEventListener('wheel', onWheel, { passive: false })
    return () => element.removeEventListener('wheel', onWheel)
  }, [move])

  useEffect(() => {
    const keyHandler = (event: KeyboardEvent) => {
      if (document.querySelector('dialog[open]') || (event.target instanceof HTMLElement && (event.target.matches('input,textarea,select') || event.target.isContentEditable))) return
      if (['ArrowDown', 'PageDown'].includes(event.key)) { event.preventDefault(); move(1) }
      if (['ArrowUp', 'PageUp'].includes(event.key)) { event.preventDefault(); move(-1) }
    }
    window.addEventListener('keydown', keyHandler)
    return () => window.removeEventListener('keydown', keyHandler)
  }, [move])
  useEffect(() => () => { if (timeout.current) clearTimeout(timeout.current) }, [])

  const current = tasks[index]
  const previous = previousIndex !== null ? tasks[previousIndex] : null
  if (!current) return null

  const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  const filtered = tasks.map((task, position) => ({ task, position })).filter(({ task }) => (area === 'Todas' || task.area === area) && normalize(task.name).includes(normalize(search)))

  return (
    <div className="premium-task-workspace">
      <aside className="premium-task-library" aria-label="Biblioteca de tarefas">
        <div className="premium-library-heading"><p className="fair-kicker">SEU REPERTÓRIO DE CUIDADO</p><h2>Tarefas<span>{tasks.length}</span></h2><p>Encontre seu próximo cuidado.</p></div>
        <input aria-label="Filtrar tarefas" placeholder="Buscar uma tarefa" value={search} onChange={event => setSearch(event.target.value)} />
        <select aria-label="Filtrar por área" value={area} onChange={event => setArea(event.target.value)}>{['Todas','Cozinha','Banheiro','Sala','Quarto','Geral'].map(item=><option key={item}>{item}</option>)}</select>
        <div className="premium-library-list">{filtered.map(({ task, position }) => {
          const visual = getTaskVisual(task)
          const related = assignments.filter(item => item.taskId === task.id)
          const complete = related.length > 0 && related.every(item => item.status === 'done')
          return <button type="button" key={task.id} aria-pressed={index === position} onClick={() => select(position)}>{visual.asset && <Image src={`/assets/tasks/${visual.asset}`} width={64} height={64} alt="" />}<span><strong>{task.name}</strong><small>{complete ? 'Concluída' : `${task.estimatedMinutes} min · ${task.area}`}</small></span>{complete && <span className="premium-library-done" aria-hidden="true">✓</span>}</button>
        })}{!filtered.length && <p className="premium-no-results">Nenhuma tarefa nesta seleção.</p>}</div>
        <button type="button" className="premium-library-manage" onClick={onManage}>Personalizar minha rotina</button>
      </aside>
    <main
      className="fair-task-pager"
      ref={root}
      aria-label="Tarefas em sequência vertical"
      onTouchStart={event => { touchStart.current = event.touches[0]?.clientY ?? null }}
      onTouchEnd={event => {
        if (touchStart.current === null) return
        const delta = touchStart.current - (event.changedTouches[0]?.clientY ?? touchStart.current)
        touchStart.current = null
        if (Math.abs(delta) > 45) move(delta > 0 ? 1 : -1)
      }}
    >
      {previous && <TaskScene key={`out-${previous.id}`} task={previous} assignments={assignments} members={members} onToggle={onToggle} onManage={onManage} position={previousIndex! + 1} total={tasks.length} isLeaving hasNext={previousIndex! < tasks.length - 1} onNext={() => move(1)} />}
      <TaskScene key={current.id} task={current} assignments={assignments} members={members} onToggle={onToggle} onManage={onManage} position={index + 1} total={tasks.length} isLeaving={false} hasNext={index < tasks.length - 1} onNext={() => move(1)} />
    </main>
    </div>
  )
}

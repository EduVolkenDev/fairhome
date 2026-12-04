'use client'

import { getTaskVisual } from '@/lib/task-visuals'
import { useEffect, useState } from 'react'
import type { Task, TaskAssignment, Member } from '@/types'

type Props = {
  tasks: Task[]
  index: number
  assignments: TaskAssignment[]
  members: Member[]
  onNavigate: (index: number) => void
  onClose: () => void
  onToggle: (id: string) => void
}

function AmbientArtwork({ file, symbol }: { file: string; symbol: string }) {
  const [failed, setFailed] = useState(false)
  if (!file || failed) {
    return <span className="ambient-art-fallback" aria-hidden="true">{symbol}</span>
  }
  return <img src={`/assets/tasks/${file}`} className="ambient-art-image" alt="" onError={() => setFailed(true)} />
}

export default function TaskAmbientOverlay({ tasks, index, assignments, members, onNavigate, onClose, onToggle }: Props) {
  const task = tasks[index]
  const [renderedIndex, setRenderedIndex] = useState(index)
  const [incoming, setIncoming] = useState(true)
  useEffect(() => {
    if (index === renderedIndex) return
    const frame = window.requestAnimationFrame(() => setIncoming(false))
    const timer = window.setTimeout(() => {
      setRenderedIndex(index)
      setIncoming(true)
    }, 260)
    return () => { window.cancelAnimationFrame(frame); window.clearTimeout(timer) }
  }, [index, renderedIndex])

  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKey)
    }
  }, [onClose])

  if (!task) return null
  const shown = tasks[renderedIndex] ?? task
  const theme = getTaskVisual(shown)
  const selectedAssignment = assignments.find(a => a.taskId === shown.id && a.status === 'pending') ??
    assignments.find(a => a.taskId === shown.id)
  const assignee = members.find(m => m.id === selectedAssignment?.memberId)
  const isDone = selectedAssignment?.status === 'done'

  return (
    <div className="ambient-overlay" role="dialog" aria-modal="true" aria-label={`Detalhes da tarefa: ${shown.name}`}>
      <div className="ambient-scene" style={{ background: theme.background }}>
        <div className="ambient-scene-top">
          <span className="ambient-brand">Fair Home <span aria-hidden="true">♥</span></span>
          <button type="button" className="ambient-close" onClick={onClose} aria-label="Fechar detalhes">×</button>
        </div>
        <div className={`ambient-fade ${incoming ? 'ambient-visible' : ''}`} key={renderedIndex}>
          <div className="ambient-headline">
            <span className="ambient-kicker">NOSSA CASA, MAIS LEVE</span>
            <h2>{shown.name}</h2>
            <p>Um cuidado de cada vez.</p>
          </div>
          <div className="ambient-art-wrap">
            <div className="ambient-art-glow" style={{ background: theme.accent }} />
            <AmbientArtwork file={theme.asset} symbol={theme.symbol} />
          </div>
          <div className="ambient-content">
            <div className="ambient-glass">
              <div className="ambient-details">
                <div><small>Responsável</small><strong>{assignee?.displayName ?? 'A definir'}</strong></div>
                <div><small>Quando</small><strong>{selectedAssignment?.dueDate ?? shown.frequency}</strong></div>
              </div>
              <p className="ambient-subtitle">{shown.estimatedMinutes} min estimados · {shown.area}</p>
              {selectedAssignment ? (
                <button className="ambient-cta" type="button" onClick={() => onToggle(selectedAssignment.id)}>
                  {isDone ? '✓ Concluída · Reabrir' : '✓ Marcar como concluída'}
                </button>
              ) : (
                <p className="ambient-no-assignment">Sem atribuição disponível para esta tarefa.</p>
              )}
            </div>
            <div className="ambient-stepper">
              <button type="button" onClick={() => onNavigate((index - 1 + tasks.length) % tasks.length)} aria-label="Tarefa anterior">←</button>
              <span>{index + 1} de {tasks.length} tarefas</span>
              <button type="button" onClick={() => onNavigate((index + 1) % tasks.length)} aria-label="Próxima tarefa">→</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

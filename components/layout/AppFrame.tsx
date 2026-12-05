'use client'

import { useEffect, useRef, useState } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { usePathname } from 'next/navigation'
import { readAppState, type AppState } from '@/lib/app-state'
import { getTaskVisual } from '@/lib/task-visuals'

const destinations = [
  { href: '/dashboard', label: 'Visão geral', detail: 'O ritmo da sua casa', symbol: '◫' },
  { href: '/tasks', label: 'Tarefas', detail: 'Um cuidado de cada vez', symbol: '✓' },
  { href: '/members', label: 'Moradores', detail: 'Quem faz acontecer', symbol: '♧' },
  { href: '/balance', label: 'Equilíbrio', detail: 'Uma divisão mais justa', symbol: '◷' },
]
const normalize = (value: string) => value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()

export default function AppFrame({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const onboarding = pathname.startsWith('/onboarding')
  const inside = onboarding || destinations.some(item => pathname.startsWith(item.href))
  const active = destinations.find(item => pathname.startsWith(item.href))
  const dialog = useRef<HTMLDialogElement>(null)
  const [query, setQuery] = useState('')
  const [searchState, setSearchState] = useState<AppState | null>(null)

  const openSearch = () => {
    setSearchState(readAppState())
    setQuery('')
    dialog.current?.showModal()
  }
  useEffect(() => {
    if (!inside) return
    const onKey = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchState(readAppState())
        setQuery('')
        if (dialog.current?.open) dialog.current.close()
        else dialog.current?.showModal()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [inside])
  if (!inside) return children
  const results = searchState?.tasks.filter(task => normalize(`${task.name} ${task.area} ${searchState.members.filter(member => searchState.assignments.some(a => a.taskId === task.id && a.memberId === member.id)).map(member=>member.displayName).join(' ')}`).includes(normalize(query))).slice(0, 8) ?? []

  return (
    <div className={`premium-workspace ${onboarding ? 'premium-setup' : ''}`}>
      <aside className="premium-sidebar">
        <Link href="/" className="premium-brand">Fair Home<span>♥</span><small>O cuidado conecta.</small></Link>
        <div className="premium-space-label">SEU ESPAÇO</div>
        <nav aria-label="Navegação do aplicativo">{destinations.map(item => <Link key={item.href} href={item.href} aria-current={active?.href === item.href ? 'page' : undefined}><span className="premium-nav-icon" aria-hidden="true">{item.symbol}</span><span>{item.label}<small>{item.detail}</small></span></Link>)}</nav>
        <button className="premium-sidebar-search" type="button" onClick={openSearch}><span>Buscar na casa</span><kbd>⌘ K</kbd></button>
        <div className="premium-sidebar-note"><span aria-hidden="true">✦</span><h2>Mais vida.<br />Menos pendências.</h2><p>Pequenos cuidados fazem espaço para grandes momentos.</p><Image src="/assets/tasks/water-plants-no-bg.webp" width={180} height={160} alt="" /></div>
        <Link className="premium-sidebar-footer" href="/">Conhecer o FairHome <span aria-hidden="true">↗</span></Link>
      </aside>
      <div className="premium-main">
        <div className="premium-topbar"><div><span>Minha casa</span><span aria-hidden="true">/</span><strong>{onboarding ? 'Vamos começar' : active?.label}</strong></div><button type="button" onClick={openSearch} className="premium-search-trigger"><span aria-hidden="true">⌕</span> Buscar tarefa, área ou pessoa <kbd>⌘ K</kbd></button><Link href="/members" className="premium-topbar-people">Nossa casa, mais leve <span aria-hidden="true">✦</span></Link></div>
        <div className="premium-page">{children}</div>
      </div>
      <dialog ref={dialog} className="premium-command" onClick={event => { if (event.target === dialog.current) dialog.current?.close() }}>
        <div className="premium-command-head"><label htmlFor="house-search">O que vamos cuidar?</label><button type="button" onClick={() => dialog.current?.close()} aria-label="Fechar busca">Esc</button></div>
        <input id="house-search" autoFocus placeholder="Busque por tarefa, área ou morador" value={query} onChange={event => setQuery(event.target.value)} />
        <div className="premium-command-results">{results.map(task => {
          const visual = getTaskVisual(task)
          return <Link key={task.id} href={`/tasks?task=${encodeURIComponent(task.id)}`} onClick={() => dialog.current?.close()}>{visual.asset && <Image src={`/assets/tasks/${visual.asset}`} width={56} height={56} alt="" />}<span><strong>{task.name}</strong><small>{task.area} · {task.estimatedMinutes} min · {task.weight} pontos</small></span><span aria-hidden="true">↗</span></Link>
        })}{results.length === 0 && <p>Nenhuma tarefa encontrada. Tente outro nome ou área.</p>}</div>
        <div className="premium-command-foot">Atalho para o cuidado certo. <span>Escape para fechar</span></div>
      </dialog>
    </div>
  )
}

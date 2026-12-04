import Link from 'next/link'
import Image from 'next/image'
import { taskCatalog } from '@/lib/task-catalog'
import { getTaskVisual } from '@/lib/task-visuals'
import Avatar from '@/components/ui/Avatar'

export default function LandingPage() {
  return (
    <main className="fair-home">
      <nav className="fair-home-nav" aria-label="Navegação principal">
        <Link className="fair-wordmark" href="/">Fair Home <span aria-hidden="true">♥</span><small>Nossa casa, mais leve</small></Link>
        <div><Link className="fair-nav-demo" href="/dashboard">Conhecer o app</Link><Link className="fair-primary fair-small" href="/onboarding">Criar minha casa</Link></div>
      </nav>

      <section className="fair-hero fair-home-width">
        <div className="fair-hero-copy">
          <p className="fair-kicker">UM CUIDADO DE CADA VEZ</p>
          <h1>Divida as tarefas.<br /><em>Não a paz.</em></h1>
          <p>Uma casa bem cuidada começa com uma rotina compartilhada. Organize os cuidados, divida as responsabilidades e deixe espaço para viver.</p>
          <div className="fair-hero-actions"><Link href="/onboarding" className="fair-primary">Criar minha casa grátis</Link><Link href="/dashboard" className="fair-secondary">Ver o app funcionando</Link></div>
          <div className="fair-housemates"><div><Avatar name="Edu" avatarId="avatar-1" size="md" /><Avatar name="Maria" avatarId="avatar-2" size="md" /><Avatar name="João" avatarId="avatar-3" size="md" /></div><span>Cada pessoa tem seu lugar.<br /><strong>E sua parte no cuidado.</strong></span></div>
        </div>
        <div className="fair-hero-scene">
          <div className="fair-scene-caption"><span>NOSSA ROTINA</span><strong>Uma casa em harmonia.</strong></div>
          <Image src="/assets/tasks/living-room.webp" alt="Ilustração de uma sala organizada" width={640} height={640} priority className="fair-hero-art" />
          <div className="fair-home-glass"><span className="fair-check-circle" aria-hidden="true">✓</span><div><strong>Organizar a sala</strong><p>Um pequeno cuidado. Um bom lugar para estar.</p></div><Avatar name="Maria" avatarId="avatar-2" size="lg" /></div>
          <span className="fair-floating-note">Mais cuidado. Menos cobrança.</span>
        </div>
      </section>

      <section className="fair-home-width fair-home-section">
        <div className="fair-section-heading"><div><p className="fair-kicker">PARA A CASA TODA</p><h2>Todo cuidado conta.</h2></div><p>Da louça às plantas, {taskCatalog.length} tarefas ilustradas para montar uma rotina com a sua cara.</p></div>
        <div className="fair-home-task-grid">{taskCatalog.map(task => <article className="fair-home-task-card" style={{ background: getTaskVisual(task).background }} key={task.id}>
          <span>{task.area}</span><Image src={task.image} width={240} height={220} alt="" /><h3>{task.name}</h3><p>{task.estimatedMinutes} min · {task.weight} {task.weight === 1 ? 'ponto' : 'pontos'}</p>
        </article>)}</div>
        <div className="fair-section-action"><Link href="/tasks" className="fair-secondary">Explorar as tarefas no app</Link></div>
      </section>

      <section className="fair-how fair-home-width fair-home-section">
        <p className="fair-kicker">COMEÇA COM VOCÊ. CONTINUA COM TODOS.</p><h2>Uma rotina para chamar de nossa.</h2>
        <div className="fair-how-grid">{[
          ['Sua casa, seu jeito', 'Crie a casa e escolha os cuidados que fazem sentido para a sua rotina.', '/assets/tasks/organize-entrance.webp'],
          ['Todo mundo participa', 'Adicione os moradores e escolha um avatar para cada pessoa.', '/assets/tasks/vacuum-clean-swipe.webp'],
          ['Um cuidado de cada vez', 'Veja o responsável, conclua as tarefas e acompanhe o equilíbrio da casa.', '/assets/tasks/bed-sheets.webp'],
        ].map(([title, description, image]) => <article key={title}><Image src={image} width={220} height={180} alt="" /><h3>{title}</h3><p>{description}</p></article>)}</div>
      </section>

      <section className="fair-home-width fair-home-cta"><p className="fair-kicker">NOSSA CASA, MAIS LEVE</p><h2>Mais tempo para o que faz<br />uma casa ser um lar.</h2><p>Comece grátis, direto no navegador.</p><Link className="fair-primary" href="/onboarding">Criar minha casa</Link></section>
      <footer className="fair-home-footer"><span className="fair-wordmark">Fair Home <span aria-hidden="true">♥</span></span><p>Divida as tarefas. Não a paz.</p><span>© {new Date().getFullYear()} FairHome</span></footer>
    </main>
  )
}

import Link from 'next/link'
import Image from 'next/image'

const steps = [
  ['Um novo jeito de cuidar.', 'Toda casa tem seu próprio ritmo. Vamos encontrar o de vocês.', 'living-room.webp'],
  ['Um lugar para chamar de nosso.', 'Dê um nome para o espaço onde a vida acontece.', 'organize-entrance.webp'],
  ['Pessoas antes das tarefas.', 'Cada personalidade tem seu lugar. Cada pessoa faz parte.', 'vacuum-clean-swipe.webp'],
  ['A rotina com a sua cara.', 'Escolha os cuidados que fazem sentido para a sua casa.', 'water-plants-no-bg.webp'],
]
export default function SetupShell({step,children}:{step:number;children:React.ReactNode}) {
  const [title,description,image]=steps[step-1]
  return <div className="app-shell premium-onboarding"><aside className="premium-setup-story"><Link href="/" className="fair-wordmark">Fair Home <span aria-hidden="true">♥</span></Link><p className="fair-kicker">SUA CASA. UM NOVO CAPÍTULO.</p><h2>{title}</h2><p>{description}</p><Image src={`/assets/tasks/${image}`} width={500} height={460} alt="" priority /><div className="premium-setup-steps">{['A casa','O nome','As pessoas','Os cuidados'].map((label,i)=><span key={label} aria-current={step===i+1?'step':undefined} className={i+1<=step?'active':''}><b>{i+1<step?'✓':i+1}</b>{label}</span>)}</div></aside><section className="premium-setup-form">{children}</section></div>
}

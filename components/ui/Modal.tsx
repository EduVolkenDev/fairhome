'use client'

import { useEffect, useRef } from 'react'

export default function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  return <dialog ref={dialog} className="premium-modal" aria-label={title} onCancel={onClose} onClick={event => { if (event.target === dialog.current) onClose() }}><div className="premium-modal-content"><div className="premium-modal-title"><div><p className="fair-kicker">O CUIDADO É COMPARTILHADO</p><h2>{title}</h2></div><button type="button" aria-label="Fechar" onClick={onClose}>×</button></div>{children}</div></dialog>
}

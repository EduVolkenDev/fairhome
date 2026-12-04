import type { Task } from '@/types'
import { catalogEntry } from './task-catalog'

export type TaskVisual = {
  asset: string
  symbol: string
  label: string
  background: string
  accent: string
}

const themes: Record<string, TaskVisual> = {
  trash: { asset: 'trash.webp', symbol: '♻', label: 'Verde menta', background: 'linear-gradient(155deg, #F8FFFD 0%, #D8F4EC 51%, #BCE8E0 100%)', accent: '#278D83' },
  dishes: { asset: 'dishes.webp', symbol: '✧', label: 'Azul céu', background: 'linear-gradient(155deg, #FAFDFF 0%, #DDEEFE 49%, #BFDDFC 100%)', accent: '#487ECA' },
  laundry: { asset: 'laundry.webp', symbol: '◈', label: 'Lavanda', background: 'linear-gradient(155deg, #FFFCFF 0%, #F0E5FC 48%, #DCCCF2 100%)', accent: '#9870C6' },
  vacuum: { asset: 'vacuum.webp', symbol: '✦', label: 'Azul piscina', background: 'linear-gradient(155deg, #F8FEFF 0%, #DBF5F8 50%, #B4E3E9 100%)', accent: '#368C9A' },
  kitchen: { asset: 'kitchen.webp', symbol: '✳', label: 'Pêssego', background: 'linear-gradient(155deg, #FFFDFC 0%, #FFEBDD 49%, #FAD4C3 100%)', accent: '#CC8C67' },
  bathroom: { asset: 'bathroom.webp', symbol: '✧', label: 'Orquídea', background: 'linear-gradient(155deg, #FEFDFF 0%, #E8E4FD 52%, #CBCBF7 100%)', accent: '#7E75C9' },
  bedding: { asset: 'bedding.webp', symbol: '♡', label: 'Rosa claro', background: 'linear-gradient(155deg, #FFFCFE 0%, #FAE7F0 52%, #F0C9DC 100%)', accent: '#C47B9D' },
  generic: { asset: '', symbol: '✦', label: 'Verde suave', background: 'linear-gradient(155deg, #FDFFFE 0%, #E5EFEA 51%, #CCDED4 100%)', accent: '#6D9A83' },
}

export function getTaskVisual(task: Pick<Task, 'name' | 'area' | 'catalogId'>): TaskVisual {
  const entry = catalogEntry(task)
  if (entry) return { ...themes[entry.theme], asset: entry.image.split('/').pop()! }
  const name = task.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  if (/lixo|recicla/.test(name)) return themes.trash
  if (/louca|prato|copo/.test(name)) return themes.dishes
  if (/cama|lenco(?:l|is)|quarto|armario/.test(name)) return themes.bedding
  if (/roupa|lavanderia|estender|passar roupa/.test(name)) return themes.laundry
  if (/aspirar|varrer|po dos moveis|pano no chao/.test(name)) return themes.vacuum
  if (/banheiro|vaso|box|banheira|sabonete|toalha/.test(name)) return themes.bathroom
  if (/cozinha|fogao|bancada|pia|geladeira|produto de limpeza/.test(name)) return themes.kitchen
  return themes.generic
}


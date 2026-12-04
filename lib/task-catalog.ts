import type { SuggestedTask, Task } from '@/types'

export const TASK_CATALOG_VERSION = 2

export const taskCatalog = [
  {
    "id": "wash-dishes",
    "catalogId": "wash-dishes",
    "name": "Lavar louça",
    "area": "Cozinha",
    "weight": 3,
    "estimatedMinutes": 20,
    "frequency": "Diário",
    "theme": "dishes",
    "image": "/assets/tasks/wash-dishes.webp",
    "aliases": [
      "Lavar louça"
    ]
  },
  {
    "id": "trash",
    "catalogId": "trash",
    "name": "Tirar lixo",
    "area": "Geral",
    "weight": 1,
    "estimatedMinutes": 5,
    "frequency": "3x por semana",
    "theme": "trash",
    "image": "/assets/tasks/trash.webp",
    "aliases": [
      "Retirar o lixo"
    ]
  },
  {
    "id": "clothes-washing",
    "catalogId": "clothes-washing",
    "name": "Lavar roupa",
    "area": "Geral",
    "weight": 2,
    "estimatedMinutes": 60,
    "frequency": "Semanal",
    "theme": "laundry",
    "image": "/assets/tasks/clothes-washing.webp",
    "aliases": []
  },
  {
    "id": "vacuum-clean-swipe",
    "catalogId": "vacuum-clean-swipe",
    "name": "Aspirar/varrer sala",
    "area": "Sala",
    "weight": 3,
    "estimatedMinutes": 20,
    "frequency": "Semanal",
    "theme": "vacuum",
    "image": "/assets/tasks/vacuum-clean-swipe.webp",
    "aliases": [
      "Aspirar sala",
      "Aspirar a sala"
    ]
  },
  {
    "id": "clean-bathroom",
    "catalogId": "clean-bathroom",
    "name": "Limpar banheiro",
    "area": "Banheiro",
    "weight": 5,
    "estimatedMinutes": 30,
    "frequency": "Semanal",
    "theme": "bathroom",
    "image": "/assets/tasks/clean-bathroom.webp",
    "aliases": [
      "Limpar vaso",
      "Limpar pia"
    ]
  },
  {
    "id": "clean-kitchen",
    "catalogId": "clean-kitchen",
    "name": "Limpar cozinha",
    "area": "Cozinha",
    "weight": 5,
    "estimatedMinutes": 40,
    "frequency": "Semanal",
    "theme": "kitchen",
    "image": "/assets/tasks/clean-kitchen.webp",
    "aliases": []
  },
  {
    "id": "bed-sheets",
    "catalogId": "bed-sheets",
    "name": "Trocar roupa de cama",
    "area": "Quarto",
    "weight": 2,
    "estimatedMinutes": 15,
    "frequency": "Quinzenal",
    "theme": "bedding",
    "image": "/assets/tasks/bed-sheets.webp",
    "aliases": [
      "Trocar lençol",
      "Trocar lençóis"
    ]
  },
  {
    "id": "buy-products",
    "catalogId": "buy-products",
    "name": "Comprar produtos de limpeza",
    "area": "Geral",
    "weight": 2,
    "estimatedMinutes": 30,
    "frequency": "Mensal",
    "theme": "kitchen",
    "image": "/assets/tasks/buy-products.webp",
    "aliases": []
  },
  {
    "id": "clean-countertop",
    "catalogId": "clean-countertop",
    "name": "Limpar bancada",
    "area": "Cozinha",
    "weight": 2,
    "estimatedMinutes": 10,
    "frequency": "Diário",
    "theme": "kitchen",
    "image": "/assets/tasks/clean-countertop.webp",
    "aliases": []
  },
  {
    "id": "clean-stove",
    "catalogId": "clean-stove",
    "name": "Limpar fogão",
    "area": "Cozinha",
    "weight": 3,
    "estimatedMinutes": 20,
    "frequency": "Semanal",
    "theme": "kitchen",
    "image": "/assets/tasks/clean-stove.webp",
    "aliases": []
  },
  {
    "id": "clean-fridge",
    "catalogId": "clean-fridge",
    "name": "Limpar geladeira",
    "area": "Cozinha",
    "weight": 3,
    "estimatedMinutes": 30,
    "frequency": "Mensal",
    "theme": "kitchen",
    "image": "/assets/tasks/clean-fridge.webp",
    "aliases": []
  },
  {
    "id": "clean-showerbox-thub",
    "catalogId": "clean-showerbox-thub",
    "name": "Limpar box/banheira",
    "area": "Banheiro",
    "weight": 4,
    "estimatedMinutes": 20,
    "frequency": "Semanal",
    "theme": "bathroom",
    "image": "/assets/tasks/clean-showerbox-thub.webp",
    "aliases": []
  },
  {
    "id": "change-towels",
    "catalogId": "change-towels",
    "name": "Trocar toalhas",
    "area": "Banheiro",
    "weight": 1,
    "estimatedMinutes": 5,
    "frequency": "Semanal",
    "theme": "bathroom",
    "image": "/assets/tasks/change-towels.webp",
    "aliases": []
  },
  {
    "id": "refill-paper-soap",
    "catalogId": "refill-paper-soap",
    "name": "Repor papel/sabonete",
    "area": "Banheiro",
    "weight": 1,
    "estimatedMinutes": 5,
    "frequency": "Semanal",
    "theme": "bathroom",
    "image": "/assets/tasks/refill-paper-soap.webp",
    "aliases": []
  },
  {
    "id": "clean-floor",
    "catalogId": "clean-floor",
    "name": "Passar pano no chão",
    "area": "Sala",
    "weight": 3,
    "estimatedMinutes": 20,
    "frequency": "Semanal",
    "theme": "vacuum",
    "image": "/assets/tasks/clean-floor.webp",
    "aliases": []
  },
  {
    "id": "living-room",
    "catalogId": "living-room",
    "name": "Organizar sala",
    "area": "Sala",
    "weight": 2,
    "estimatedMinutes": 15,
    "frequency": "Diário",
    "theme": "vacuum",
    "image": "/assets/tasks/living-room.webp",
    "aliases": [
      "Organizar objetos"
    ]
  },
  {
    "id": "clean-dust",
    "catalogId": "clean-dust",
    "name": "Tirar pó dos móveis",
    "area": "Sala",
    "weight": 2,
    "estimatedMinutes": 15,
    "frequency": "Quinzenal",
    "theme": "vacuum",
    "image": "/assets/tasks/clean-dust.webp",
    "aliases": []
  },
  {
    "id": "organize-closet",
    "catalogId": "organize-closet",
    "name": "Organizar armário",
    "area": "Quarto",
    "weight": 2,
    "estimatedMinutes": 20,
    "frequency": "Mensal",
    "theme": "bedding",
    "image": "/assets/tasks/organize-closet.webp",
    "aliases": []
  },
  {
    "id": "vacuum-swipe",
    "catalogId": "vacuum-swipe",
    "name": "Aspirar/varrer quarto",
    "area": "Quarto",
    "weight": 2,
    "estimatedMinutes": 15,
    "frequency": "Semanal",
    "theme": "vacuum",
    "image": "/assets/tasks/vacuum-swipe.webp",
    "aliases": []
  },
  {
    "id": "clothes",
    "catalogId": "clothes",
    "name": "Estender roupa",
    "area": "Geral",
    "weight": 1,
    "estimatedMinutes": 15,
    "frequency": "Semanal",
    "theme": "laundry",
    "image": "/assets/tasks/clothes.webp",
    "aliases": [
      "Guardar roupa"
    ]
  },
  {
    "id": "clean-windows",
    "catalogId": "clean-windows",
    "name": "Limpar janelas",
    "area": "Geral",
    "weight": 3,
    "estimatedMinutes": 25,
    "frequency": "Quinzenal",
    "theme": "dishes",
    "image": "/assets/tasks/clean-windows.webp",
    "aliases": []
  },
  {
    "id": "organize-entrance",
    "catalogId": "organize-entrance",
    "name": "Organizar entrada",
    "area": "Geral",
    "weight": 1,
    "estimatedMinutes": 10,
    "frequency": "Diário",
    "theme": "bedding",
    "image": "/assets/tasks/organize-entrance.webp",
    "aliases": []
  },
  {
    "id": "pets-care",
    "catalogId": "pets-care",
    "name": "Cuidar dos pets",
    "area": "Geral",
    "weight": 2,
    "estimatedMinutes": 15,
    "frequency": "Diário",
    "theme": "kitchen",
    "image": "/assets/tasks/pets-care.webp",
    "aliases": []
  },
  {
    "id": "water-plants-no-bg",
    "catalogId": "water-plants-no-bg",
    "name": "Regar as plantas",
    "area": "Geral",
    "weight": 1,
    "estimatedMinutes": 10,
    "frequency": "3x por semana",
    "theme": "trash",
    "image": "/assets/tasks/water-plants-no-bg.webp",
    "aliases": []
  }
] as const satisfies readonly (SuggestedTask & { id: string; image: string; theme: string; aliases: readonly string[] })[]

const normalize = (name: string) => name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim()

export function catalogEntry(task: Pick<Task, 'name' | 'area' | 'catalogId'>) {
  const name = normalize(task.name)
  return taskCatalog.find(item => item.id === task.catalogId) ?? taskCatalog.find(item => normalize(item.name) === name || item.aliases.some(alias => normalize(alias) === name))
}

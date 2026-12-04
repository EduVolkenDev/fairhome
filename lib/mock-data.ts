import { taskCatalog } from './task-catalog'
import type {
  House,
  Member,
  Task,
  TaskAssignment,
  WeeklyBalance,
} from '@/types'

export const mockHouse: House = {
  id: 'house-1',
  name: 'Apartamento 204',
  type: 'friends',
  createdAt: '2024-01-01',
}

export const mockMembers: Member[] = [
  {
    id: 'member-1',
    houseId: 'house-1',
    displayName: 'Edu',
    email: 'edu@email.com',
    avatarId: 'avatar-1',
    avatarColor: '#6FAF8E',
    role: 'admin',
    createdAt: '2024-01-01',
  },
  {
    id: 'member-2',
    houseId: 'house-1',
    displayName: 'Maria',
    email: 'maria@email.com',
    avatarId: 'avatar-2',
    avatarColor: '#AFCBFF',
    role: 'member',
    createdAt: '2024-01-01',
  },
  {
    id: 'member-3',
    houseId: 'house-1',
    displayName: 'João',
    email: 'joao@email.com',
    avatarId: 'avatar-3',
    avatarColor: '#FFC9A0',
    role: 'member',
    createdAt: '2024-01-01',
  },
]

export const mockTasks: Task[] = taskCatalog.map((item, index) => ({
  id: `task-${[2, 3, 7, 4, 1, 5, 6, 8][index] ?? index + 1}`,
  catalogId: item.id,
  houseId: 'house-1',
  name: item.name,
  area: item.area,
  frequency: item.frequency,
  weight: item.weight,
  estimatedMinutes: item.estimatedMinutes,
  isActive: true,
  createdAt: '2024-01-01',
}))

// Datas relativas à semana atual para a demo
const today = new Date()
const getDate = (offset: number) => {
  const d = new Date(today)
  d.setDate(d.getDate() + offset)
  return d.toISOString().split('T')[0]
}

export const mockAssignments: TaskAssignment[] = [
  // Hoje
  {
    id: 'a-1',
    taskId: 'task-3',
    houseId: 'house-1',
    memberId: 'member-1',
    dueDate: getDate(0),
    status: 'pending',
    points: 1,
  },
  {
    id: 'a-2',
    taskId: 'task-2',
    houseId: 'house-1',
    memberId: 'member-2',
    dueDate: getDate(0),
    status: 'done',
    completedAt: new Date().toISOString(),
    points: 3,
  },
  // Amanhã
  {
    id: 'a-3',
    taskId: 'task-4',
    houseId: 'house-1',
    memberId: 'member-3',
    dueDate: getDate(1),
    status: 'pending',
    points: 3,
  },
  {
    id: 'a-4',
    taskId: 'task-7',
    houseId: 'house-1',
    memberId: 'member-1',
    dueDate: getDate(1),
    status: 'pending',
    points: 2,
  },
  // Esta semana
  {
    id: 'a-5',
    taskId: 'task-1',
    houseId: 'house-1',
    memberId: 'member-3',
    dueDate: getDate(2),
    status: 'pending',
    points: 5,
  },
  {
    id: 'a-6',
    taskId: 'task-5',
    houseId: 'house-1',
    memberId: 'member-2',
    dueDate: getDate(3),
    status: 'pending',
    points: 5,
  },
  {
    id: 'a-7',
    taskId: 'task-6',
    houseId: 'house-1',
    memberId: 'member-1',
    dueDate: getDate(4),
    status: 'pending',
    points: 2,
  },
  {
    id: 'a-8',
    taskId: 'task-3',
    houseId: 'house-1',
    memberId: 'member-2',
    dueDate: getDate(4),
    status: 'pending',
    points: 1,
  },
]

export const mockWeeklyBalance: WeeklyBalance[] = [
  { memberId: 'member-1', weekPoints: 12, totalPoints: 46 },
  { memberId: 'member-2', weekPoints: 10, totalPoints: 43 },
  { memberId: 'member-3', weekPoints: 4, totalPoints: 21 },
]

export const suggestedTasks = taskCatalog

export const WEIGHT_LABELS: Record<number, string> = {
  1: 'Muito leve',
  2: 'Leve',
  3: 'Média',
  5: 'Pesada',
  8: 'Muito pesada',
}

import { catalogEntry, taskCatalog, TASK_CATALOG_VERSION } from './task-catalog'
import type {
  House,
  HouseType,
  Member,
  SuggestedTask,
  Task,
  TaskAssignment,
  WeeklyBalance,
} from '@/types'
import {
  mockAssignments,
  mockHouse,
  mockMembers,
  mockTasks,
  mockWeeklyBalance,
  suggestedTasks,
} from './mock-data'

export const APP_STATE_KEY = 'fairhome-app-state-v1'
export const ONBOARDING_DRAFT_KEY = 'fairhome-onboarding-draft-v1'

export interface AppState {
  catalogVersion?: number
  house: House
  members: Member[]
  tasks: Task[]
  assignments: TaskAssignment[]
  weeklyBalance: WeeklyBalance[]
}

export interface OnboardingDraft {
  houseName: string
  ownerAvatarId?: string
  houseType: HouseType
  members: Array<Pick<Member, 'displayName' | 'email' | 'avatarColor' | 'avatarId'>>
}

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export function createInitialAppState(): AppState {
  return {
    catalogVersion: TASK_CATALOG_VERSION,
    house: clone(mockHouse),
    members: clone(mockMembers),
    tasks: clone(mockTasks),
    assignments: [
      ...clone(mockAssignments),
      ...buildAssignments(mockTasks.filter(task => !mockAssignments.some(assignment => assignment.taskId === task.id)), mockMembers, mockHouse.id),
    ],
    weeklyBalance: clone(mockWeeklyBalance),
  }
}

export function readAppState(): AppState {
  if (typeof window === 'undefined') return createInitialAppState()

  try {
    const raw = window.localStorage.getItem(APP_STATE_KEY)
    if (!raw) return createInitialAppState()
    const parsed = JSON.parse(raw) as AppState
    if (!parsed.house || !Array.isArray(parsed.members) || !Array.isArray(parsed.tasks)) {
      return createInitialAppState()
    }
    if ((parsed.catalogVersion ?? 0) < TASK_CATALOG_VERSION) {
      if (!window.localStorage.getItem('fairhome-before-catalog-v2')) window.localStorage.setItem('fairhome-before-catalog-v2', raw)
      return addCatalogTasks(parsed)
    }
    return parsed
  } catch {
    return createInitialAppState()
  }
}

export function saveAppState(state: AppState) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(APP_STATE_KEY, JSON.stringify(state))
  }
}

export function saveOnboardingDraft(draft: OnboardingDraft) {
  if (typeof window !== 'undefined') {
    window.localStorage.setItem(ONBOARDING_DRAFT_KEY, JSON.stringify(draft))
  }
}

export function readOnboardingDraft(): OnboardingDraft | null {
  if (typeof window === 'undefined') return null

  try {
    const raw = window.localStorage.getItem(ONBOARDING_DRAFT_KEY)
    return raw ? (JSON.parse(raw) as OnboardingDraft) : null
  } catch {
    return null
  }
}

export function clearOnboardingDraft() {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem(ONBOARDING_DRAFT_KEY)
  }
}

export function useableTaskFromSuggested(
  suggestion: SuggestedTask,
  houseId: string,
  index: number
): Task {
  return {
    id: `task-${Date.now()}-${index}`,
    houseId,
    catalogId: suggestion.catalogId,
    name: suggestion.name,
    area: suggestion.area,
    frequency: suggestion.frequency,
    weight: suggestion.weight,
    estimatedMinutes: suggestion.estimatedMinutes,
    isActive: true,
    createdAt: new Date().toISOString(),
  }
}

function dateForOffset(offset: number) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + offset)
  return date.toISOString().split('T')[0]
}

export function buildAssignments(tasks: Task[], members: Member[], houseId: string): TaskAssignment[] {
  if (!members.length) return []

  return tasks.map((task, index) => ({
    id: `assignment-${Date.now()}-${index}`,
    taskId: task.id,
    houseId,
    memberId: members[index % members.length].id,
    dueDate: dateForOffset(index % 7),
    status: 'pending',
    points: task.weight,
  }))
}

export function createAppStateFromOnboarding(
  draft: OnboardingDraft,
  selectedNames: Set<string>
): AppState {
  const houseId = `house-${Date.now()}`
  const house: House = {
    id: houseId,
    name: draft.houseName.trim(),
    type: draft.houseType,
    createdAt: new Date().toISOString(),
  }

  const members: Member[] = [
    {
      id: `member-${Date.now()}-owner`,
      houseId,
      displayName: 'Você',
      avatarId: draft.ownerAvatarId,
      avatarColor: '#6FAF8E',
      role: 'admin',
      createdAt: new Date().toISOString(),
    },
    ...draft.members.filter((member) => member.displayName.trim()).map((member, index) => ({
      id: `member-${Date.now()}-${index}`,
      houseId,
      displayName: member.displayName,
      email: member.email || undefined,
      avatarId: member.avatarId,
      avatarColor: member.avatarColor,
      role: 'member' as const,
      createdAt: new Date().toISOString(),
    })),
  ]

  const tasks = suggestedTasks
    .filter((task) => selectedNames.has(task.name))
    .map((task, index) => useableTaskFromSuggested(task, houseId, index))
  const assignments = buildAssignments(tasks, members, houseId)

  return {
    catalogVersion: TASK_CATALOG_VERSION,
    house,
    members,
    tasks,
    assignments,
    weeklyBalance: members.map((member) => ({ memberId: member.id, weekPoints: 0, totalPoints: 0 })),
  }
}

export function getWeeklyBalance(state: AppState): WeeklyBalance[] {
  return state.members.map((member) => {
    const memberAssignments = state.assignments.filter((assignment) => assignment.memberId === member.id)
    const weekPoints = memberAssignments.reduce((sum, assignment) => sum + assignment.points, 0)
    const completedPoints = memberAssignments
      .filter((assignment) => assignment.status === 'done')
      .reduce((sum, assignment) => sum + assignment.points, 0)

    return {
      memberId: member.id,
      weekPoints,
      totalPoints: Math.max(weekPoints, completedPoints),
    }
  })
}


export function addCatalogTasks(state: AppState): AppState {
  const present = new Set(state.tasks.map(task => catalogEntry(task)?.id))
  const tasks = taskCatalog.filter(item => !present.has(item.id)).map((item, index) => ({
    ...useableTaskFromSuggested(item, state.house.id, index),
    id: `catalog-${state.house.id}-${item.id}`,
  }))
  return {
    ...state,
    catalogVersion: TASK_CATALOG_VERSION,
    tasks: [...state.tasks, ...tasks],
    assignments: [...state.assignments, ...buildAssignments(tasks, state.members, state.house.id)],
  }
}

// Preserve completed work; distribute only pending effort to the lightest workload.
export function rebalancePending(state: AppState): AppState {
  if (!state.members.length) return state
  const loads = new Map(state.members.map(member => [member.id, 0]))
  state.assignments.filter(a => a.status === 'done').forEach(a => loads.set(a.memberId, (loads.get(a.memberId) ?? 0) + a.points))
  const nextOwners = new Map<string, string>()
  ;[...state.assignments].filter(a => a.status === 'pending').sort((a,b)=>b.points-a.points).forEach(assignment => {
    const member = state.members.reduce((lightest, candidate) => (loads.get(candidate.id) ?? 0) < (loads.get(lightest.id) ?? 0) ? candidate : lightest)
    nextOwners.set(assignment.id, member.id)
    loads.set(member.id, (loads.get(member.id) ?? 0) + assignment.points)
  })
  return {...state,assignments:state.assignments.map(a=>nextOwners.has(a.id)?{...a,memberId:nextOwners.get(a.id)!}:a)}
}

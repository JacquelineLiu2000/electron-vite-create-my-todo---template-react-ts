import { create } from 'zustand'
import type { TodoFilter } from '@shared/types'

interface UIState {
  filter: TodoFilter
  setFilter: (filter: TodoFilter) => void
}

export const useUIStore = create<UIState>((set) => ({
  filter: 'all',
  setFilter: (filter) => set({ filter })
}))

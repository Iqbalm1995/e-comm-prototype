import { create } from 'zustand'

interface CounterState {
  count: number
  increment: () => void
  decrement: () => void
  reset: () => void
  history: number[]
  theme: 'dark' | 'light'
  toggleTheme: () => void
}

export const useCounterStore = create<CounterState>((set) => ({
  count: 0,
  history: [],
  theme: 'dark',
  increment: () => set((state) => {
    const nextCount = state.count + 1
    return {
      count: nextCount,
      history: [...state.history.slice(-9), nextCount]
    }
  }),
  decrement: () => set((state) => {
    const nextCount = state.count - 1
    return {
      count: nextCount,
      history: [...state.history.slice(-9), nextCount]
    }
  }),
  reset: () => set({ count: 0, history: [] }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
}))

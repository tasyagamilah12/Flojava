import { create } from 'zustand';

interface ClockState {
  offsetMs: number;
  advance: (ms: number) => void;
  reset: () => void;
}

export const useClockStore = create<ClockState>((set) => ({
  offsetMs: 0,
  advance: (ms) => set((state) => ({ offsetMs: state.offsetMs + ms })),
  reset: () => set({ offsetMs: 0 }),
}));

export function getNow(): number {
  return Date.now() + useClockStore.getState().offsetMs;
}

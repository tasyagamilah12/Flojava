import { create } from 'zustand';
import { Role } from '@/types/user';

interface RoleState {
  role: Role;
  toggle: () => void;
  setRole: (role: Role) => void;
}

const ROLE_CYCLE: Role[] = ['buyer', 'seller', 'admin'];

export const useRoleStore = create<RoleState>((set) => ({
  role: 'buyer',
  toggle: () =>
    set((state) => {
      const nextIdx = (ROLE_CYCLE.indexOf(state.role) + 1) % ROLE_CYCLE.length;
      return { role: ROLE_CYCLE[nextIdx] };
    }),
  setRole: (role: Role) => set({ role }),
}));

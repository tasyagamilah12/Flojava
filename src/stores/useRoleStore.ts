import { create } from 'zustand';
import { Role } from '@/types/user';

interface RoleState {
  role: Role;
  toggle: () => void;
  setRole: (role: Role) => void;
}

export const useRoleStore = create<RoleState>((set) => ({
  role: 'buyer',
  toggle: () =>
    set((state) => ({
      role: state.role === 'buyer' ? 'seller' : 'buyer',
    })),
  setRole: (role: Role) => set({ role }),
}));

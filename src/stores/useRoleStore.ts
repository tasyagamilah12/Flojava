import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Role } from '@/types/user';

export interface AuthAccount {
  id: string;
  name: string;
  email: string;
  role: Role;
  organization: string;
}

interface StoredAccount extends AuthAccount {
  password: string;
}

const DEFAULT_ACCOUNTS: Record<string, StoredAccount> = {
  'buyer@flojava.id': {
    id: 'usr-buyer-01',
    name: 'Andi Pratama',
    email: 'buyer@flojava.id',
    password: 'buyer123',
    role: 'buyer',
    organization: 'Kala Cerita Roastery',
  },
  'seller@flojava.id': {
    id: 'usr-seller-01',
    name: 'Hendra Wijaya',
    email: 'seller@flojava.id',
    password: 'seller123',
    role: 'seller',
    organization: 'Koperasi Kopi Gayo Mandiri',
  },
  'admin@flojava.id': {
    id: 'usr-admin-01',
    name: 'Tasya Gamilah',
    email: 'admin@flojava.id',
    password: 'admin123',
    role: 'admin',
    organization: 'Flojava Platform Governance',
  },
};

interface RoleState {
  role: Role;
  currentUser: AuthAccount | null;
  accounts: Record<string, StoredAccount>;
  loginWithCredentials: (
    email: string,
    password: string
  ) => { ok: true; user: AuthAccount } | { ok: false; error: string };
  registerAccount: (params: {
    name: string;
    email: string;
    password: string;
    role: 'buyer' | 'seller';
    organization: string;
  }) => { ok: true; user: AuthAccount } | { ok: false; error: string };
  logout: () => void;
  setRole: (role: Role) => void;
  toggle: () => void;
}

function setRoleCookie(role: Role | null) {
  if (typeof document === 'undefined') return;
  if (!role) {
    document.cookie = 'flojava_role=; path=/; max-age=0; SameSite=Lax';
  } else {
    document.cookie = `flojava_role=${role}; path=/; max-age=86400; SameSite=Lax`;
  }
}

export const useRoleStore = create<RoleState>()(
  persist(
    (set, get) => ({
      role: 'buyer',
      currentUser: null,
      accounts: DEFAULT_ACCOUNTS,

      loginWithCredentials: (email, password) => {
        const normalized = email.trim().toLowerCase();
        const found = get().accounts[normalized];
        if (!found || found.password !== password) {
          return { ok: false, error: 'Email belum terdaftar atau kata sandi salah.' };
        }

        const { password: _pwd, ...user } = found;
        void _pwd;
        setRoleCookie(user.role);
        set({ role: user.role, currentUser: user });
        return { ok: true, user };
      },

      registerAccount: ({ name, email, password, role, organization }) => {
        const normalized = email.trim().toLowerCase();
        if (!normalized.includes('@')) {
          return { ok: false, error: 'Format email tidak valid.' };
        }
        if (password.length < 6) {
          return { ok: false, error: 'Kata sandi minimal 6 karakter.' };
        }
        if (get().accounts[normalized]) {
          return { ok: false, error: 'Email ini sudah terdaftar. Silakan masuk (Login).' };
        }

        const newAccount: StoredAccount = {
          id: `usr-${Date.now()}`,
          name: name.trim(),
          email: normalized,
          password,
          role,
          organization: organization.trim() || (role === 'seller' ? 'Koperasi Mitra' : 'Pembeli Retail'),
        };

        const { password: _pwd, ...publicUser } = newAccount;
        void _pwd;

        setRoleCookie(role);
        set((state) => ({
          accounts: { ...state.accounts, [normalized]: newAccount },
          role,
          currentUser: publicUser,
        }));

        return { ok: true, user: publicUser };
      },

      logout: () => {
        setRoleCookie(null);
        set({ role: 'buyer', currentUser: null });
      },

      setRole: (role: Role) => {
        setRoleCookie(role);
        set({ role });
      },

      toggle: () => {},
    }),
    {
      name: 'flojava-auth-session',
    }
  )
);

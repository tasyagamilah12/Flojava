import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { Role } from '@/types/user';

export interface ShippingAddress {
  recipientName: string;
  phone: string;
  fullAddress: string;
  city: string;
  postalCode: string;
}

export interface AuthAccount {
  id: string;
  username: string;
  name: string;
  email: string;
  phone?: string;
  role: Role;
  organization: string;
  address?: ShippingAddress;
}

interface StoredAccount extends AuthAccount {
  password: string;
}

const DEFAULT_ACCOUNTS: Record<string, StoredAccount> = {
  'buyer@flojava.id': {
    id: 'usr-buyer-01',
    username: 'andi_roastery',
    name: 'Andi Pratama',
    email: 'buyer@flojava.id',
    phone: '081234567890',
    password: 'buyer123',
    role: 'buyer',
    organization: 'Kala Cerita Roastery',
  },
  'seller@flojava.id': {
    id: 'usr-seller-01',
    username: 'gayo_mandiri',
    name: 'Hendra Wijaya',
    email: 'seller@flojava.id',
    phone: '081298765432',
    password: 'seller123',
    role: 'seller',
    organization: 'Koperasi Kopi Gayo Mandiri',
  },
  'admin@flojava.id': {
    id: 'usr-admin-01',
    username: 'admin_flojava',
    name: 'Tasya Gamilah',
    email: 'admin@flojava.id',
    phone: '085712345678',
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
  updateProfile: (patch: Partial<Pick<AuthAccount, 'name' | 'phone' | 'organization'>>) => void;
  saveAddress: (address: ShippingAddress) => void;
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
          return { ok: false, error: 'Email ini sudah terdaftar. Silakan masuk.' };
        }

        const username = normalized.split('@')[0].replace(/[^a-z0-9_]/gi, '_');
        const newAccount: StoredAccount = {
          id: `usr-${Date.now()}`,
          username,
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

      updateProfile: (patch) => {
        const user = get().currentUser;
        if (!user) return;
        const updatedUser: AuthAccount = { ...user, ...patch };
        set((state) => {
          const existing = state.accounts[user.email];
          return {
            currentUser: updatedUser,
            accounts: existing
              ? { ...state.accounts, [user.email]: { ...existing, ...patch } }
              : state.accounts,
          };
        });
      },

      saveAddress: (address) => {
        const user = get().currentUser;
        if (!user) return;
        const updatedUser: AuthAccount = { ...user, address };
        set((state) => {
          const existing = state.accounts[user.email];
          return {
            currentUser: updatedUser,
            accounts: existing
              ? { ...state.accounts, [user.email]: { ...existing, address } }
              : state.accounts,
          };
        });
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
    { name: 'flojava-auth-session' }
  )
);

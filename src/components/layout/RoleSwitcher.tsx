'use client';

import React, { useCallback } from 'react';
import { useRoleStore } from '@/stores/useRoleStore';
import { Role } from '@/types/user';
import { User, Store, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

const ROLE_OPTIONS: {
  value: Role;
  label: string;
  activeClass: string;
  icon: React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>;
}[] = [
  { value: 'buyer', label: 'Buyer', activeClass: 'bg-primary text-white shadow-sm', icon: User },
  { value: 'seller', label: 'Seller', activeClass: 'bg-secondary text-white shadow-sm', icon: Store },
  { value: 'admin', label: 'Admin', activeClass: 'bg-espresso text-white shadow-sm', icon: ShieldCheck },
];

export function RoleSwitcher() {
  const role = useRoleStore((state) => state.role);
  const setRole = useRoleStore((state) => state.setRole);

  const handleSelect = useCallback(
    (nextRole: Role) => {
      setRole(nextRole);
    },
    [setRole]
  );

  return (
    <aside
      aria-label="Role Switcher Flojava"
      className="fixed bottom-6 right-6 z-50 select-none print:hidden"
    >
      <div
        role="group"
        aria-label="Pilih mode peran pengguna"
        className={cn(
          'flex items-center gap-1 rounded-full border p-1 shadow-xl backdrop-blur-md transition-colors',
          role === 'admin'
            ? 'border-caramel/40 bg-espresso/95'
            : 'border-border bg-white/95'
        )}
      >
        {ROLE_OPTIONS.map((opt) => {
          const isActive = role === opt.value;
          const Icon = opt.icon;
          return (
            <button
              key={opt.value}
              type="button"
              onClick={() => handleSelect(opt.value)}
              aria-pressed={isActive}
              aria-label={`Beralih ke mode ${opt.label}`}
              className={cn(
                'flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition-all duration-200',
                isActive
                  ? opt.activeClass
                  : role === 'admin'
                  ? 'text-white/70 hover:text-white hover:bg-white/10'
                  : 'text-text-dark/70 hover:text-primary hover:bg-cream'
              )}
            >
              <Icon
                className={cn(
                  'h-3.5 w-3.5',
                  isActive && opt.value === 'buyer' && 'text-caramel',
                  isActive && opt.value === 'admin' && 'text-caramel'
                )}
                aria-hidden="true"
              />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </aside>
  );
}

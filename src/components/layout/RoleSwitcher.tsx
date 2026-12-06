'use client';

import React, { useCallback } from 'react';
import { useRoleStore } from '@/stores/useRoleStore';
import { User, Store, ArrowRight } from 'lucide-react';
import { cn } from '@/utils/cn';

export function RoleSwitcher() {
  const role = useRoleStore((state) => state.role);
  const toggle = useRoleStore((state) => state.toggle);

  const handleToggle = useCallback(() => {
    toggle();
  }, [toggle]);

  const isBuyer = role === 'buyer';

  return (
    <aside
      aria-label="Role Switcher Flojava"
      className="fixed bottom-6 right-6 z-50 select-none print:hidden"
    >
      <button
        type="button"
        onClick={handleToggle}
        aria-label={`Beralih mode ke ${isBuyer ? 'Seller' : 'Buyer'}`}
        className={cn(
          'group flex items-center gap-3 rounded-full px-4 py-2.5 shadow-xl transition-all duration-300 hover:scale-[1.03] active:scale-[0.98]',
          'border border-white/20 text-white backdrop-blur-md',
          isBuyer ? 'bg-primary hover:bg-[#152e22]' : 'bg-secondary hover:bg-[#77522e]'
        )}
      >
        {/* Left Side: Icon & Active Role */}
        <span className="flex items-center gap-1.5 text-xs font-medium tracking-wide">
          {isBuyer ? (
            <User className="h-4 w-4 text-caramel" aria-hidden="true" />
          ) : (
            <Store className="h-4 w-4 text-[#FDFBF7]" aria-hidden="true" />
          )}
          <span>Mode: <strong className="font-semibold">{isBuyer ? 'Buyer' : 'Seller'}</strong></span>
        </span>

        {/* Divider */}
        <span className="h-3 w-px bg-white/30" aria-hidden="true" />

        {/* Right Side: Switch action hint */}
        <span className="flex items-center gap-1 text-[11px] font-medium text-white/90 group-hover:text-white">
          <span>{isBuyer ? '→ Seller' : '→ Buyer'}</span>
          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
        </span>
      </button>
    </aside>
  );
}

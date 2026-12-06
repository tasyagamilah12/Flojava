'use client';

import React from 'react';
import { useToastStore, ToastVariant } from '@/stores/useToastStore';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';
import { cn } from '@/utils/cn';

const VARIANT_CONFIG: Record<
  ToastVariant,
  { bg: string; text: string; border: string; icon: React.ComponentType<{ className?: string }> }
> = {
  success: {
    bg: 'bg-[#1B3B2B]',
    text: 'text-white',
    border: 'border-emerald-600/40',
    icon: CheckCircle2,
  },
  error: {
    bg: 'bg-rose-900',
    text: 'text-white',
    border: 'border-rose-600/40',
    icon: AlertCircle,
  },
  info: {
    bg: 'bg-sky-900',
    text: 'text-white',
    border: 'border-sky-600/40',
    icon: Info,
  },
  warning: {
    bg: 'bg-amber-900',
    text: 'text-white',
    border: 'border-amber-600/40',
    icon: AlertTriangle,
  },
};

export function ToastContainer() {
  const toasts = useToastStore((s) => s.toasts);
  const removeToast = useToastStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <aside
      aria-live="polite"
      aria-label="Pemberitahuan Sistem"
      className="fixed top-5 right-4 sm:right-6 left-4 sm:left-auto z-[100] flex flex-col gap-2 pointer-events-none"
    >
      {toasts.map((item) => {
        const config = VARIANT_CONFIG[item.variant];
        const IconComponent = config.icon;

        return (
          <div
            key={item.id}
            role="status"
            className={cn(
              'pointer-events-auto flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 shadow-2xl backdrop-blur-md',
              'transition-all duration-300 animate-in slide-in-from-top-3 max-w-md w-full',
              config.bg,
              config.text,
              config.border
            )}
          >
            <div className="flex items-center gap-2.5">
              <IconComponent className="h-5 w-5 shrink-0 text-caramel" />
              <span className="text-xs sm:text-sm font-medium leading-snug">{item.message}</span>
            </div>

            <button
              type="button"
              onClick={() => removeToast(item.id)}
              aria-label="Tutup notifikasi"
              className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white transition-colors"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        );
      })}
    </aside>
  );
}

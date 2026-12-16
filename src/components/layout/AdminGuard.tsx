'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { Button } from '@/components/ui/Button';
import { ShieldAlert, ArrowRight } from 'lucide-react';

export interface AdminGuardProps {
  children: React.ReactNode;
}

export function AdminGuard({ children }: AdminGuardProps) {
  const router = useRouter();
  const role = useRoleStore((s) => s.role);
  const setRole = useRoleStore((s) => s.setRole);

  const handleSwitchToAdmin = useCallback(() => {
    setRole('admin');
  }, [setRole]);

  const handleBackToMarketplace = useCallback(() => {
    router.push('/marketplace');
  }, [router]);

  if (role !== 'admin') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-espresso/10 text-espresso shadow-sm">
          <ShieldAlert className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          Halaman ini hanya untuk Admin
        </h1>
        <p className="mt-2 text-sm text-text-dark/70 leading-relaxed">
          Anda sedang mengakses area manajemen platform Flojava (verifikasi vendor, komplain, moderasi ulasan, dan analitik GMV) menggunakan mode{' '}
          <strong className="capitalize">{role}</strong>.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="primary"
            size="lg"
            onClick={handleSwitchToAdmin}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            className="bg-espresso hover:bg-espresso/90 shadow-md"
          >
            Pindah ke mode Admin
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={handleBackToMarketplace}
          >
            Kembali ke Marketplace
          </Button>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}

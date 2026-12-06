'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { Button } from '@/components/ui/Button';
import { HandCoins, PackageCheck, LayoutDashboard, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface RFQTriggerProps {
  productSlug: string;
  productName: string;
  isOutOfStock?: boolean;
  className?: string;
}

export function RFQTrigger({
  productSlug,
  productName,
  isOutOfStock = false,
  className,
}: RFQTriggerProps) {
  const router = useRouter();
  const role = useRoleStore((s) => s.role);
  const isSeller = role === 'seller';

  const handleNegotiateClick = useCallback(() => {
    router.push(`/rfq/new?product=${productSlug}`);
  }, [productSlug, router]);

  const handleSampleClick = useCallback(() => {
    router.push(`/rfq/new?product=${productSlug}&sample=true`);
  }, [productSlug, router]);

  const handleSellerDashboard = useCallback(() => {
    router.push('/seller/dashboard');
  }, [router]);

  if (isSeller) {
    return (
      <div className={cn('flex flex-col gap-3 rounded-2xl border border-secondary/20 bg-cream/60 p-5', className)}>
        <div className="flex items-center gap-2 text-xs font-semibold text-secondary">
          <ShieldCheck className="h-4 w-4" aria-hidden="true" />
          <span>Tampilan Mode Penjual (Koperasi / Petani)</span>
        </div>
        <p className="text-xs text-text-dark/70">
          Anda sedang mengelola komoditas ini. Periksa penawaran volume yang diajukan oleh calon pembeli roastery.
        </p>
        <Button
          variant="secondary"
          size="lg"
          fullWidth
          onClick={handleSellerDashboard}
          leftIcon={<LayoutDashboard className="h-4 w-4" />}
        >
          Buka Dashboard Negosiasi RFQ
        </Button>
      </div>
    );
  }

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Primary CTA: Ajukan Negosiasi */}
      <Button
        variant="primary"
        size="lg"
        fullWidth
        disabled={isOutOfStock}
        onClick={handleNegotiateClick}
        leftIcon={<HandCoins className="h-5 w-5 text-caramel" />}
        aria-label={`Ajukan negosiasi harga untuk ${productName}`}
        className="shadow-lg hover:shadow-xl py-3.5 text-base"
      >
        <span>{isOutOfStock ? 'Stok Habis (Tidak Dapat Nego)' : 'Ajukan Negosiasi Harga'}</span>
      </Button>

      {/* Secondary Outline CTA: Minta Sampel */}
      <Button
        variant="outline"
        size="lg"
        fullWidth
        disabled={isOutOfStock}
        onClick={handleSampleClick}
        leftIcon={<PackageCheck className="h-5 w-5 text-secondary" />}
        aria-label={`Minta sampel 1 kg untuk ${productName}`}
        className="border-secondary/30 hover:border-secondary hover:bg-cream/50 text-secondary font-semibold"
      >
        <span>Minta Sampel (1 kg Cupping Batch)</span>
      </Button>

      <p className="text-center text-[11px] text-muted">
        Negosiasi dilindungi rekening bersama (Escrow Flojava) &amp; kontrak digital legal.
      </p>
    </div>
  );
}

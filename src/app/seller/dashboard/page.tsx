'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { useRFQStore } from '@/stores/useRFQStore';
import { formatPrice, formatWeight } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import {
  Inbox,
  Clock,
  CheckCircle2,
  Store,
  ArrowRight,
  FileText,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { RFQStatus } from '@/types/rfq';

function getSellerBadgeConfig(status: RFQStatus): {
  label: string;
  variant: 'warning' | 'info' | 'success' | 'muted' | 'default';
} {
  switch (status) {
    case 'pending':
      return { label: 'Menunggu', variant: 'warning' };
    case 'counter':
      return { label: 'Counter Dikirim', variant: 'info' };
    case 'accepted':
      return { label: 'Sepakat', variant: 'success' };
    case 'rejected':
      return { label: 'Ditolak', variant: 'muted' };
    case 'contract':
      return { label: 'Kontrak', variant: 'success' };
  }
}

export default function SellerDashboardPage() {
  const router = useRouter();
  const role = useRoleStore((s) => s.role);
  const setRole = useRoleStore((s) => s.setRole);
  const rfqs = useRFQStore((s) => s.rfqs);

  // Stats calculation
  const stats = useMemo(() => {
    const total = rfqs.length;
    const pending = rfqs.filter((r) => r.status === 'pending').length;
    const successful = rfqs.filter(
      (r) => r.status === 'accepted' || r.status === 'contract'
    ).length;
    return { total, pending, successful };
  }, [rfqs]);

  // Role guard: If role === 'buyer', show helpful switcher
  if (role === 'buyer') {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-3xl bg-cream text-secondary shadow-sm">
          <Store className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          Area Dashboard Khusus Penjual
        </h1>
        <p className="mt-2 text-sm text-text-dark/70 leading-relaxed">
          Halaman ini menampilkan seluruh penawaran RFQ masuk dari roastery dan pembeli komoditas.
          Saat ini Anda sedang berada dalam <strong>Mode Pembeli (Buyer)</strong>.
        </p>
        <div className="mt-6 flex flex-wrap items-center justify-center gap-4">
          <Button
            variant="secondary"
            size="lg"
            onClick={() => setRole('seller')}
            rightIcon={<ArrowRight className="h-4 w-4" />}
            className="shadow-md"
          >
            Pindah ke Mode Seller (Penjual)
          </Button>

          <Button
            variant="outline"
            size="lg"
            onClick={() => router.push('/marketplace')}
          >
            Kembali ke Marketplace
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-1">
            <Store className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
            <span>Koperasi &amp; Kelompok Tani Partner</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
            Dashboard Penjualan &amp; RFQ Masuk
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
            Kelola penawaran harga dari roastery mitra, ajukan harga tandingan (counter-offer), dan terbitkan kontrak dagang.
          </p>
        </div>

        {/* Quick Demo Switcher Indicator */}
        <div className="flex items-center gap-2 rounded-xl bg-white border border-border px-3.5 py-2 text-xs">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          <span className="text-muted">Status Akun:</span>
          <strong className="text-primary">Koperasi Tani Terverifikasi</strong>
        </div>
      </div>

      {/* 3 Stats Summary Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
        {/* Card 1: Total RFQ Masuk */}
        <div className="flex items-center justify-between rounded-2xl border border-border bg-white p-6 shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-muted block">
              Total RFQ Masuk
            </span>
            <span className="font-serif text-3xl font-bold text-primary mt-1 block">
              {stats.total}
            </span>
            <span className="text-[11px] text-muted mt-0.5 block">Akumulasi seluruh sesi</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-primary">
            <Inbox className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>

        {/* Card 2: Menunggu Respons */}
        <div className="flex items-center justify-between rounded-2xl border border-amber-200 bg-amber-50/40 p-6 shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-amber-800 block">
              Menunggu Respons
            </span>
            <span className="font-serif text-3xl font-bold text-amber-900 mt-1 block">
              {stats.pending}
            </span>
            <span className="text-[11px] text-amber-700/80 mt-0.5 block">Butuh tindak lanjut segera</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
            <Clock className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>

        {/* Card 3: Transaksi Berhasil */}
        <div className="flex items-center justify-between rounded-2xl border border-emerald-200 bg-emerald-50/40 p-6 shadow-sm">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-emerald-800 block">
              Transaksi Berhasil
            </span>
            <span className="font-serif text-3xl font-bold text-emerald-900 mt-1 block">
              {stats.successful}
            </span>
            <span className="text-[11px] text-emerald-700/80 mt-0.5 block">Sepakat / Terbit Kontrak</span>
          </div>
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-800">
            <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
          </div>
        </div>
      </div>

      {/* Main Table: Incoming RFQs */}
      <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-border bg-cream/40 px-6 py-4">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h2 className="font-serif text-lg font-bold text-primary">
              Daftar Permintaan Negosiasi (RFQ Masuk)
            </h2>
          </div>
          <span className="text-xs text-muted font-medium">
            Urut berdasarkan aktivitas terbaru
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs" aria-label="Tabel daftar RFQ masuk">
            <thead>
              <tr className="border-b border-border/80 bg-cream/20 text-muted uppercase text-[10px] tracking-wider">
                <th scope="col" className="px-6 py-3.5 font-bold"># ID</th>
                <th scope="col" className="px-6 py-3.5 font-bold">Komoditas Produk</th>
                <th scope="col" className="px-6 py-3.5 font-bold">Calon Pembeli</th>
                <th scope="col" className="px-6 py-3.5 font-bold">Jumlah</th>
                <th scope="col" className="px-6 py-3.5 font-bold">Harga Ditawar</th>
                <th scope="col" className="px-6 py-3.5 font-bold">Status</th>
                <th scope="col" className="px-6 py-3.5 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {rfqs.map((rfq) => {
                const badgeConfig = getSellerBadgeConfig(rfq.status);
                const isPending = rfq.status === 'pending';

                return (
                  <tr
                    key={rfq.id}
                    className={cn(
                      'transition-colors hover:bg-cream/40',
                      isPending && 'bg-amber-50/20'
                    )}
                  >
                    <td className="px-6 py-4 font-mono font-bold text-primary">
                      {rfq.id.toUpperCase()}
                    </td>
                    <td className="px-6 py-4 font-semibold text-text-dark max-w-xs truncate">
                      {rfq.productName}
                      {rfq.sampleRequested && (
                        <span className="ml-2 inline-flex items-center rounded bg-caramel/15 px-1.5 py-0.5 text-[9px] font-bold text-caramel">
                          + Sampel 1kg
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-text-dark/80 font-medium">
                      {rfq.buyerName}
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-text-dark">
                      {formatWeight(rfq.requestedKg)}
                    </td>
                    <td className="px-6 py-4">
                      <span className="font-mono font-bold text-primary block">
                        {formatPrice(rfq.offeredPricePerKg)}/kg
                      </span>
                      <span className="text-[10px] text-muted">
                        Total: {formatPrice(rfq.requestedKg * rfq.offeredPricePerKg)}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <Badge variant={badgeConfig.variant} size="xs">
                        {badgeConfig.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Link
                        href={`/seller/rfq/${rfq.id}`}
                        className={cn(
                          'inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-xs transition-all',
                          isPending
                            ? 'bg-primary text-white hover:bg-[#152e22]'
                            : 'border border-border bg-white text-secondary hover:border-caramel hover:text-primary'
                        )}
                      >
                        <span>{isPending ? 'Tanggapi RFQ' : 'Lihat Detail'}</span>
                        <ArrowRight className="h-3 w-3" aria-hidden="true" />
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

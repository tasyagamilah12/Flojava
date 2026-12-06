'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRFQStore } from '@/stores/useRFQStore';
import { formatPrice, formatWeight, formatDate, formatRFQStatus } from '@/utils/formatters';

import {
  Clock,
  RefreshCw,
  CheckCircle2,
  ArrowRight,
  Coffee,
  Plus,
} from 'lucide-react';
import { cn } from '@/utils/cn';

type FilterTab = 'all' | 'pending' | 'counter' | 'completed';

export default function BuyerRFQListPage() {
  const rfqs = useRFQStore((s) => s.rfqs);
  const [activeTab, setActiveTab] = useState<FilterTab>('all');

  const filteredRFQs = useMemo(() => {
    switch (activeTab) {
      case 'pending':
        return rfqs.filter((r) => r.status === 'pending');
      case 'counter':
        return rfqs.filter((r) => r.status === 'counter');
      case 'completed':
        return rfqs.filter((r) => r.status === 'accepted' || r.status === 'contract');
      case 'all':
      default:
        return rfqs;
    }
  }, [rfqs, activeTab]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <span className="text-xs font-bold uppercase tracking-wider text-caramel block mb-1">
            Riwayat Pembelian &amp; Negosiasi
          </span>
          <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
            Daftar Permintaan Penawaran (RFQ Saya)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
            Pantau status respon penawaran harga dari koperasi petani dan lanjutkan ke penerbitan kontrak dagang.
          </p>
        </div>

        <Link
          href="/marketplace"
          className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white shadow-md hover:bg-[#152e22] transition-colors"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Ajukan RFQ Baru</span>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-2">
        <button
          type="button"
          onClick={() => setActiveTab('all')}
          className={cn(
            'rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'all'
              ? 'bg-primary text-white shadow-sm'
              : 'bg-white border border-border text-text-dark hover:bg-cream/50'
          )}
        >
          Semua ({rfqs.length})
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pending')}
          className={cn(
            'flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'pending'
              ? 'bg-amber-600 text-white shadow-sm'
              : 'bg-white border border-border text-text-dark hover:bg-amber-50'
          )}
        >
          <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Menunggu ({rfqs.filter((r) => r.status === 'pending').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('counter')}
          className={cn(
            'flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'counter'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-white border border-border text-text-dark hover:bg-blue-50'
          )}
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Negosiasi / Counter ({rfqs.filter((r) => r.status === 'counter').length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('completed')}
          className={cn(
            'flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'completed'
              ? 'bg-emerald-700 text-white shadow-sm'
              : 'bg-white border border-border text-text-dark hover:bg-emerald-50'
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Selesai &amp; Kontrak ({rfqs.filter((r) => r.status === 'accepted' || r.status === 'contract').length})</span>
        </button>
      </div>

      {/* RFQ Table */}
      {filteredRFQs.length > 0 ? (
        <div className="overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" aria-label="Tabel daftar RFQ pembeli">
              <thead>
                <tr className="border-b border-border/80 bg-cream/30 text-muted uppercase text-[10px] tracking-wider">
                  <th scope="col" className="px-6 py-4 font-bold"># ID</th>
                  <th scope="col" className="px-6 py-4 font-bold">Komoditas Produk</th>
                  <th scope="col" className="px-6 py-4 font-bold">Pemasok Koperasi</th>
                  <th scope="col" className="px-6 py-4 font-bold">Kuantitas</th>
                  <th scope="col" className="px-6 py-4 font-bold">Harga Ditawar</th>
                  <th scope="col" className="px-6 py-4 font-bold">Status</th>
                  <th scope="col" className="px-6 py-4 text-right font-bold">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {filteredRFQs.map((rfq) => {
                  const statusInfo = formatRFQStatus(rfq.status);
                  const isActionable = rfq.status === 'counter' || rfq.status === 'accepted';

                  return (
                    <tr
                      key={rfq.id}
                      className={cn(
                        'transition-colors hover:bg-cream/40',
                        rfq.status === 'counter' && 'bg-blue-50/20'
                      )}
                    >
                      <td className="px-6 py-4 font-mono font-bold text-primary">
                        {rfq.id.toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="font-semibold text-text-dark">{rfq.productName}</div>
                        <div className="text-[10px] text-muted">
                          {formatDate(rfq.requestedAt)}
                          {rfq.sampleRequested && (
                            <span className="ml-2 font-bold text-caramel">· Uji Sampel</span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4 text-text-dark/80 font-medium">
                        {rfq.sellerName}
                      </td>
                      <td className="px-6 py-4 font-mono font-bold text-text-dark">
                        {formatWeight(rfq.requestedKg)}
                      </td>
                      <td className="px-6 py-4">
                        <span className="font-mono font-bold text-primary block">
                          {formatPrice(rfq.counterPricePerKg ?? rfq.offeredPricePerKg)}/kg
                        </span>
                        <span className="text-[10px] text-muted">
                          Total: {formatPrice(rfq.requestedKg * (rfq.counterPricePerKg ?? rfq.offeredPricePerKg))}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[10px] font-bold border',
                            statusInfo.bg,
                            statusInfo.color,
                            statusInfo.border
                          )}
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" />
                          <span>{statusInfo.label}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <Link
                          href={`/rfq/${rfq.id}`}
                          className={cn(
                            'inline-flex items-center gap-1 rounded-xl px-3 py-1.5 text-xs font-semibold shadow-xs transition-all',
                            isActionable
                              ? 'bg-primary text-white hover:bg-[#152e22]'
                              : 'border border-border bg-white text-secondary hover:border-caramel hover:text-primary'
                          )}
                        >
                          <span>{isActionable ? 'Tinjau & Lanjut' : 'Lihat Detail'}</span>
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
      ) : (
        /* Empty State */
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white p-14 text-center shadow-sm">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-secondary mb-4">
            <Coffee className="h-8 w-8" aria-hidden="true" />
          </div>
          <h3 className="font-serif text-2xl font-bold text-primary">
            Belum ada penawaran pada filter ini
          </h3>
          <p className="mt-2 text-xs sm:text-sm text-text-dark/70 max-w-sm">
            Mulai eksplorasi katalog komoditas specialty dan ajukan negosiasi harga langsung ke koperasi petani.
          </p>
          <Link
            href="/marketplace"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-xs font-bold text-white shadow-md hover:bg-[#152e22]"
          >
            <span>Mulai dari Marketplace</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      )}
    </div>
  );
}

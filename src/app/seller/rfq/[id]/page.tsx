'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useRFQStore } from '@/stores/useRFQStore';
import { useProductStore } from '@/stores/useProductStore';
import { CounterOfferForm } from '@/components/rfq/CounterOfferForm';
import { RFQTimeline } from '@/components/rfq/RFQTimeline';
import { ChevronRight, ArrowLeft, Store, FileText } from 'lucide-react';

export default function SellerRFQDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const rfq = useRFQStore((s) => s.getRFQById(id));
  const products = useProductStore((s) => s.products);

  if (!rfq) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-secondary">
          <FileText className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          RFQ Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-text-dark/70">
          Nomor RFQ &quot;{id}&quot; tidak terdaftar di sistem.
        </p>
        <Link
          href="/seller/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#152e22]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Dashboard Penjual</span>
        </Link>
      </div>
    );
  }

  const matchingProduct = products.find((p) => p.id === rfq.productId);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Navigation Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/seller/dashboard" className="hover:text-primary transition-colors">
          Dashboard Penjual
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <span className="font-semibold text-text-dark">Tinjauan RFQ #{rfq.id.toUpperCase()}</span>
      </nav>

      {/* Header Banner */}
      <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-secondary mb-1">
          <Store className="h-4 w-4 text-caramel" aria-hidden="true" />
          <span>Tanggapan Negosiasi Penjual</span>
        </div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary">
          Permintaan Negosiasi #{rfq.id.toUpperCase()}
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
          Tinjau penawaran kuantitas dan harga dari <strong>{rfq.buyerName}</strong> untuk komoditas <strong>{rfq.productName}</strong>.
        </p>

        {/* Form area */}
        <div className="mt-8">
          <CounterOfferForm rfq={rfq} product={matchingProduct} />
        </div>
      </div>

      {/* Lifecycle Timeline */}
      <RFQTimeline rfq={rfq} />
    </div>
  );
}

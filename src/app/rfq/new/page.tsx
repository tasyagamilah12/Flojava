'use client';

import React, { Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { useProductStore } from '@/stores/useProductStore';
import { RFQForm } from '@/components/rfq/RFQForm';
import { ChevronRight, ArrowLeft, ShieldCheck } from 'lucide-react';

function RFQNewContent() {
  const searchParams = useSearchParams();
  const productSlug = searchParams.get('product') || 'arabica-gayo-single-origin';
  const isSample = searchParams.get('sample') === 'true';

  const getBySlug = useProductStore((s) => s.getBySlug);
  const products = useProductStore((s) => s.products);

  const product = getBySlug(productSlug) || products[0];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/marketplace" className="hover:text-primary transition-colors">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <Link href={`/product/${product.slug}`} className="hover:text-primary transition-colors">
          {product.shortName}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <span className="font-semibold text-text-dark">Form Negosiasi RFQ</span>
      </nav>

      {/* Main Container Card */}
      <div className="rounded-3xl border border-border bg-white p-6 sm:p-8 shadow-xl">
        <div className="mb-6 border-b border-border pb-5">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-caramel mb-1">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            <span>Flojava B2B RFQ Negotiation Engine</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary">
            Ajukan Penawaran Harga (Request for Quotation)
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
            Kirimkan penawaran volume kuantitas dan harga per kilogram langsung ke koperasi petani mitra.
            Negosiasi tercatat transparan dan mengikat setelah kedua belah pihak sepakat.
          </p>
        </div>

        <RFQForm product={product} isSampleMode={isSample} />
      </div>

      <div className="mt-6 text-center">
        <Link
          href={`/product/${product.slug}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-secondary hover:text-caramel transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Kembali ke Halaman Spesifikasi Produk</span>
        </Link>
      </div>
    </div>
  );
}

export default function RFQNewPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-3xl px-4 py-20 text-center text-sm text-muted">
          Memuat formulir negosiasi RFQ...
        </div>
      }
    >
      <RFQNewContent />
    </Suspense>
  );
}

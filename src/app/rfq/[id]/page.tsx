'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useRFQStore } from '@/stores/useRFQStore';
import { useProductStore } from '@/stores/useProductStore';
import { formatPrice, formatWeight, formatDate, formatRFQStatus } from '@/utils/formatters';
import { RFQTimeline } from '@/components/rfq/RFQTimeline';
import { ContractView } from '@/components/rfq/ContractView';
import { Button } from '@/components/ui/Button';
import {
  Clock,
  RefreshCw,
  CheckCircle2,
  XCircle,
  FileText,
  ChevronRight,
  ArrowLeft,
  ArrowUpRight,
  TrendingUp,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export default function BuyerRFQDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  const rfq = useRFQStore((s) => s.getRFQById(id));
  const acceptRFQ = useRFQStore((s) => s.acceptRFQ);
  const rejectRFQ = useRFQStore((s) => s.rejectRFQ);
  const moveToContract = useRFQStore((s) => s.moveToContract);
  const products = useProductStore((s) => s.products);

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  }, []);

  const handleAcceptCounter = useCallback(() => {
    if (!rfq) return;
    acceptRFQ(rfq.id);
    showToast('Harga tandingan penjual berhasil disepakati!');
  }, [rfq, acceptRFQ, showToast]);

  const handleRejectOffer = useCallback(() => {
    if (!rfq) return;
    rejectRFQ(rfq.id);
    showToast('Penawaran harga tandingan ditolak.');
  }, [rfq, rejectRFQ, showToast]);

  const handleOpenContract = useCallback(() => {
    if (!rfq) return;
    moveToContract(rfq.id);
  }, [rfq, moveToContract]);

  if (!rfq) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-secondary">
          <FileText className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          Data RFQ Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-text-dark/70">
          Nomor RFQ &quot;{id}&quot; tidak terdaftar pada sesi simulasi saat ini.
        </p>
        <Link
          href="/marketplace"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white shadow hover:bg-[#152e22]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>Kembali ke Marketplace</span>
        </Link>
      </div>
    );
  }

  const matchingProduct = products.find((p) => p.id === rfq.productId);
  const statusInfo = formatRFQStatus(rfq.status);
  const finalPrice = rfq.finalPricePerKg ?? rfq.counterPricePerKg ?? rfq.offeredPricePerKg;
  const totalValue = rfq.requestedKg * finalPrice;
  const differencePerKg = rfq.counterPricePerKg
    ? rfq.counterPricePerKg - rfq.offeredPricePerKg
    : 0;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Toast Alert */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-white shadow-2xl animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5 text-caramel" aria-hidden="true" />
          <span className="text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Navigation Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-primary transition-colors">
          Beranda
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <Link href="/marketplace" className="hover:text-primary transition-colors">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <span className="font-semibold text-text-dark">Pelacakan RFQ #{rfq.id}</span>
      </nav>

      {/* Top Banner Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-border bg-white p-6 shadow-sm">
        <div>
          <span className="text-[11px] font-mono text-muted uppercase tracking-wider block">
            ID PENAWARAN: {rfq.id.toUpperCase()}
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-primary mt-0.5">
            Pelacakan Status Negosiasi
          </h1>
          <p className="text-xs text-text-dark/70 mt-1">
            Penjual: <strong>{rfq.sellerName}</strong>
          </p>
        </div>

        <div
          className={cn(
            'inline-flex items-center gap-2 rounded-full px-4 py-1.5 text-xs font-bold border',
            statusInfo.bg,
            statusInfo.color,
            statusInfo.border
          )}
        >
          <span className="relative flex h-2 w-2">
            <span className="relative inline-flex h-2 w-2 rounded-full bg-current" />
          </span>
          <span>{statusInfo.label}</span>
        </div>
      </div>

      {/* Conditional Status Cards */}
      {/* 1. STATUS: PENDING */}
      {rfq.status === 'pending' && (
        <div className="rounded-3xl border border-amber-200 bg-amber-50/50 p-6 sm:p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <Clock className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif text-2xl font-bold text-amber-900">
                Menunggu Respons Penjual
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-amber-800/80">
                Penawaran Anda sedang ditinjau oleh pihak koperasi petani. Anda akan menerima notifikasi segera setelah mereka memberikan tanggapan atau harga tandingan.
              </p>

              {/* Order Data Summary */}
              <div className="mt-6 rounded-2xl border border-amber-200/80 bg-white p-5 text-xs space-y-2.5">
                <div className="flex justify-between border-b border-border/60 pb-2">
                  <span className="text-muted">Produk yang Diajukan:</span>
                  <span className="font-bold text-primary">{rfq.productName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Jumlah Pesanan:</span>
                  <span className="font-mono font-bold text-text-dark">
                    {formatWeight(rfq.requestedKg)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Harga Tawaran Anda:</span>
                  <span className="font-mono font-bold text-primary">
                    {formatPrice(rfq.offeredPricePerKg)} / kg
                  </span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border/60 font-bold text-sm">
                  <span>Total Nilai Penawaran:</span>
                  <span className="font-serif text-xl text-primary">
                    {formatPrice(rfq.requestedKg * rfq.offeredPricePerKg)}
                  </span>
                </div>
                <div className="flex justify-between text-muted text-[11px] pt-1">
                  <span>Waktu Pengajuan:</span>
                  <span className="font-mono">{formatDate(rfq.requestedAt)}</span>
                </div>
              </div>

              {/* Demo Hint */}
              <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-amber-100/70 p-3 text-xs text-amber-900">
                <span>
                  💡 <strong>Tip Demo GEMASTIK:</strong> Beralih ke <strong>Mode Seller</strong> lewat tombol pojok kanan bawah untuk mencoba alur merespons penawaran ini.
                </span>
                <Link
                  href={`/seller/rfq/${rfq.id}`}
                  className="font-bold underline hover:text-amber-950 inline-flex items-center gap-1"
                >
                  Buka Tampilan Seller →
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. STATUS: COUNTER (SELLER PROPOSED COUNTER PRICE) */}
      {rfq.status === 'counter' && (
        <div className="rounded-3xl border-2 border-blue-200 bg-blue-50/60 p-6 sm:p-8 shadow-md">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-100 text-blue-700">
              <RefreshCw className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-xs font-bold text-blue-800 mb-1">
                <TrendingUp className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Negosiasi Aktif</span>
              </div>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-blue-950">
                Penjual Mengajukan Harga Tandingan (Counter-Offer)
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-blue-900/80">
                Koperasi petani mengajukan penyesuaian harga per kilogram untuk volume pesanan Anda. Anda dapat menyetujui harga tandingan ini untuk langsung lanjut ke kontrak, atau menolak penawaran.
              </p>

              {/* Comparison Box */}
              <div className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-4 rounded-2xl border border-blue-200 bg-white p-5 text-center">
                <div className="p-2">
                  <span className="text-[11px] font-semibold text-muted block">Harga Tawaran Anda</span>
                  <span className="font-serif text-xl font-bold text-text-dark mt-1 block">
                    {formatPrice(rfq.offeredPricePerKg)}
                  </span>
                  <span className="text-[10px] text-muted">/ kg</span>
                </div>

                <div className="p-2 border-y sm:border-y-0 sm:border-x border-border bg-blue-50/50 rounded-xl">
                  <span className="text-[11px] font-bold text-blue-800 block">
                    Harga Tandingan Penjual
                  </span>
                  <span className="font-serif text-2xl font-bold text-blue-900 mt-1 block">
                    {formatPrice(rfq.counterPricePerKg || 0)}
                  </span>
                  <span className="text-[10px] font-semibold text-blue-700">
                    / kg (Total: {formatPrice(rfq.requestedKg * (rfq.counterPricePerKg || 0))})
                  </span>
                </div>

                <div className="p-2">
                  <span className="text-[11px] font-semibold text-muted block">Selisih Penyesuaian</span>
                  <span className="font-serif text-xl font-bold text-caramel mt-1 block">
                    + {formatPrice(differencePerKg)}
                  </span>
                  <span className="text-[10px] text-muted">/ kg</span>
                </div>
              </div>

              {/* Notes from seller if any */}
              {rfq.notes && (
                <div className="mt-4 rounded-xl border border-blue-100 bg-white/80 p-3.5 text-xs text-text-dark/80">
                  <span className="font-bold text-primary block mb-0.5">Catatan Penjual:</span>
                  <p className="italic">&quot;{rfq.notes}&quot;</p>
                </div>
              )}

              {/* Action Buttons: Tolak vs Terima */}
              <div className="mt-6 flex flex-wrap items-center justify-end gap-3 pt-4 border-t border-blue-200">
                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={handleRejectOffer}
                  className="border-rose-200 text-rose-700 hover:bg-rose-50"
                >
                  Tolak Penawaran
                </Button>

                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleAcceptCounter}
                  rightIcon={<CheckCircle2 className="h-4 w-4" />}
                  className="bg-emerald-700 hover:bg-emerald-800 text-white px-6 shadow-lg"
                >
                  Terima Harga Tandingan ({formatPrice(rfq.counterPricePerKg || 0)}/kg)
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. STATUS: ACCEPTED */}
      {rfq.status === 'accepted' && (
        <div className="rounded-3xl border border-emerald-300 bg-emerald-50/70 p-6 sm:p-8 shadow-lg">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif text-2xl sm:text-3xl font-bold text-emerald-950">
                🎉 Penawaran Disepakati!
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-emerald-900/80">
                Kedua belah pihak telah menyetujui kuantitas dan harga satuan. Sistem Flojava telah menyiapkan Surat Perjanjian Kontrak Dagang digital untuk Anda tinjau dan selesaikan.
              </p>

              <div className="mt-6 rounded-2xl border border-emerald-200 bg-white p-5 text-xs space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted">Komoditas:</span>
                  <span className="font-semibold text-text-dark">{rfq.productName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Kuantitas Disepakati:</span>
                  <span className="font-mono font-semibold">{formatWeight(rfq.requestedKg)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted">Harga Final Bersih:</span>
                  <span className="font-mono font-bold text-primary">{formatPrice(finalPrice)} / kg</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-border font-bold text-sm">
                  <span>Total Nilai Kontrak:</span>
                  <span className="font-serif text-2xl text-primary">{formatPrice(totalValue)}</span>
                </div>
              </div>

              <div className="mt-6 flex justify-end">
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  onClick={handleOpenContract}
                  rightIcon={<ArrowUpRight className="h-4 w-4" />}
                  className="bg-primary hover:bg-[#152e22] text-white px-8 shadow-xl"
                >
                  Lihat Kontrak &amp; Bayar →
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 4. STATUS: CONTRACT (DIGITAL CONTRACT DOCUMENT) */}
      {rfq.status === 'contract' && (
        <ContractView rfq={rfq} />
      )}

      {/* 5. STATUS: REJECTED */}
      {rfq.status === 'rejected' && (
        <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-6 sm:p-8 shadow-sm">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-rose-100 text-rose-700">
              <XCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <div className="flex-1">
              <h2 className="font-serif text-2xl font-bold text-rose-950">
                Penawaran Ditolak
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-rose-900/80">
                Negosiasi untuk sesi ini telah dihentikan karena harga atau kuantitas belum menemukan titik temu yang disepakati bersama. Anda dapat mengajukan penawaran baru dengan parameter yang berbeda.
              </p>

              <div className="mt-6 flex items-center gap-4">
                <Link
                  href={matchingProduct ? `/rfq/new?product=${matchingProduct.slug}` : '/marketplace'}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-semibold text-white shadow hover:bg-[#152e22]"
                >
                  <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Ajukan Penawaran Baru</span>
                </Link>

                <Link
                  href="/marketplace"
                  className="text-xs font-semibold text-secondary hover:text-caramel underline underline-offset-4"
                >
                  Eksplorasi Komoditas Lainnya
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Vertical Lifecycle Audit Trail Timeline */}
      <RFQTimeline rfq={rfq} />
    </div>
  );
}

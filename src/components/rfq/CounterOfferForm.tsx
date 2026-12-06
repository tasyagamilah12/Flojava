'use client';

import React, { useState, useCallback, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { RFQ } from '@/types/rfq';
import { Product } from '@/types/product';
import { useRFQStore } from '@/stores/useRFQStore';
import { formatPrice, formatWeight, calcTieredPrice } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
  Building,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export interface CounterOfferFormProps {
  rfq: RFQ;
  product?: Product;
}

type ResponseMode = 'accept' | 'counter' | 'reject';

export function CounterOfferForm({ rfq, product }: CounterOfferFormProps) {
  const router = useRouter();
  const acceptRFQ = useRFQStore((s) => s.acceptRFQ);
  const counterOffer = useRFQStore((s) => s.counterOffer);
  const rejectRFQ = useRFQStore((s) => s.rejectRFQ);

  const [responseMode, setResponseMode] = useState<ResponseMode>('counter');

  // Default suggested counter price (e.g. midway between offered and catalog price)
  const baselineCatalogPrice = useMemo(() => {
    if (product) {
      return calcTieredPrice(product.tieredPricing, rfq.requestedKg);
    }
    return rfq.offeredPricePerKg * 1.08;
  }, [product, rfq.requestedKg, rfq.offeredPricePerKg]);

  const defaultCounter = useMemo(() => {
    if (rfq.counterPricePerKg) return rfq.counterPricePerKg;
    // Suggest price slightly higher than buyer's offer
    return Math.round((rfq.offeredPricePerKg + baselineCatalogPrice) / 2000) * 1000;
  }, [rfq.counterPricePerKg, rfq.offeredPricePerKg, baselineCatalogPrice]);

  const [counterPrice, setCounterPrice] = useState<number>(defaultCounter);
  const [rejectModalOpen, setRejectModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Counter total value calculation
  const counterTotal = rfq.requestedKg * counterPrice;
  const difference = counterPrice - rfq.offeredPricePerKg;

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
  }, []);

  const handleSubmitResponse = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      setIsSubmitting(true);

      if (responseMode === 'accept') {
        acceptRFQ(rfq.id);
        showToast('Harga pembeli berhasil diterima dan disepakati!');
        setTimeout(() => {
          router.push('/seller/dashboard');
        }, 800);
      } else if (responseMode === 'counter') {
        counterOffer(rfq.id, counterPrice);
        showToast(`Harga tandingan ${formatPrice(counterPrice)}/kg berhasil diajukan ke pembeli!`);
        setTimeout(() => {
          router.push('/seller/dashboard');
        }, 800);
      } else if (responseMode === 'reject') {
        setRejectModalOpen(true);
        setIsSubmitting(false);
      }
    },
    [responseMode, acceptRFQ, counterOffer, rfq.id, counterPrice, showToast, router]
  );

  const handleConfirmReject = useCallback(() => {
    rejectRFQ(rfq.id);
    setRejectModalOpen(false);
    showToast('Permintaan RFQ telah ditolak.');
    setTimeout(() => {
      router.push('/seller/dashboard');
    }, 800);
  }, [rejectRFQ, rfq.id, showToast, router]);

  const isAlreadyActioned = rfq.status === 'accepted' || rfq.status === 'contract';

  return (
    <div className="space-y-6">
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl bg-primary px-5 py-3 text-white shadow-2xl animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5 text-caramel" aria-hidden="true" />
          <span className="text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Buyer's Request Summary Section */}
      <div className="rounded-2xl border border-border bg-[#FDFBF7] p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-border/80 pb-3">
          <div className="flex items-center gap-2">
            <Building className="h-4 w-4 text-secondary" aria-hidden="true" />
            <span className="text-xs font-bold text-muted uppercase">Permintaan dari Calon Pembeli</span>
          </div>
          <span className="font-mono text-xs font-bold text-primary">{rfq.buyerName}</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="rounded-xl border border-border bg-white p-3">
            <span className="text-muted block text-[11px]">Jumlah Volume</span>
            <span className="font-mono text-base font-bold text-text-dark mt-0.5 block">
              {formatWeight(rfq.requestedKg)}
            </span>
          </div>

          <div className="rounded-xl border border-border bg-white p-3">
            <span className="text-muted block text-[11px]">Harga yang Ditawar</span>
            <span className="font-mono text-base font-bold text-primary mt-0.5 block">
              {formatPrice(rfq.offeredPricePerKg)} / kg
            </span>
          </div>

          <div className="rounded-xl border border-border bg-white p-3">
            <span className="text-muted block text-[11px]">Total Nilai Tawaran</span>
            <span className="font-serif text-lg font-bold text-primary mt-0.5 block">
              {formatPrice(rfq.requestedKg * rfq.offeredPricePerKg)}
            </span>
          </div>
        </div>

        {/* Sample & Notes */}
        <div className="rounded-xl border border-border bg-white p-4 text-xs space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-muted font-medium">Permintaan Sampel Uji:</span>
            <span className="font-semibold text-text-dark">
              {rfq.sampleRequested ? '✅ Ya, pembeli meminta sampel 1 kg terlebih dahulu' : 'Tidak meminta sampel'}
            </span>
          </div>

          {rfq.notes && (
            <div className="pt-2 border-t border-border/60">
              <span className="text-muted font-medium block mb-0.5">Catatan Pembeli:</span>
              <p className="italic text-text-dark/80">&quot;{rfq.notes}&quot;</p>
            </div>
          )}
        </div>

        {/* Baseline Catalog Price */}
        <div className="rounded-xl border border-secondary/20 bg-cream/70 p-3 text-xs flex justify-between items-center text-secondary">
          <span>Standar Harga Katalog Koperasi untuk volume ini:</span>
          <span className="font-mono font-bold">{formatPrice(baselineCatalogPrice)} / kg</span>
        </div>
      </div>

      {/* Seller Action Decision Form */}
      {!isAlreadyActioned ? (
        <form onSubmit={handleSubmitResponse} className="rounded-2xl border border-border bg-white p-6 shadow-sm space-y-5">
          <div className="flex items-center gap-2 border-b border-border pb-3">
            <TrendingUp className="h-4 w-4 text-caramel" aria-hidden="true" />
            <h3 className="font-serif text-lg font-bold text-primary">
              Tentukan Respons Penjual (Koperasi Tani)
            </h3>
          </div>

          {/* 3 Decision Radio Cards */}
          <div className="space-y-3">
            {/* 1. Terima Harga Pembeli */}
            <label
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all',
                responseMode === 'accept'
                  ? 'border-emerald-600 bg-emerald-50/50 ring-1 ring-emerald-600'
                  : 'border-border hover:bg-cream/40'
              )}
            >
              <input
                type="radio"
                name="responseOption"
                checked={responseMode === 'accept'}
                onChange={() => setResponseMode('accept')}
                className="mt-1 h-4 w-4 text-emerald-600 focus:ring-emerald-500 accent-emerald-600"
              />
              <div className="text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-emerald-950 text-sm">
                    Terima Harga Penawaran Pembeli
                  </span>
                  <span className="rounded bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
                    Deal Langsung
                  </span>
                </div>
                <p className="mt-1 text-text-dark/70">
                  Sepakati harga Rp {rfq.offeredPricePerKg.toLocaleString('id-ID')}/kg. Sistem akan langsung mengarahkan pembeli ke penerbitan Kontrak Dagang.
                </p>
              </div>
            </label>

            {/* 2. Ajukan Harga Tandingan (Counter-Offer) */}
            <div
              className={cn(
                'rounded-2xl border p-4 transition-all',
                responseMode === 'counter'
                  ? 'border-primary bg-primary/[0.02] ring-1 ring-primary'
                  : 'border-border hover:bg-cream/40'
              )}
            >
              <label className="flex items-start gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="responseOption"
                  checked={responseMode === 'counter'}
                  onChange={() => setResponseMode('counter')}
                  className="mt-1 h-4 w-4 text-primary focus:ring-primary accent-primary"
                />
                <div className="text-xs flex-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary text-sm">
                      Ajukan Harga Tandingan (Counter-Offer)
                    </span>
                    <span className="rounded bg-caramel/15 px-2 py-0.5 text-[10px] font-bold text-caramel">
                      Negosiasi Ulang
                    </span>
                  </div>
                  <p className="mt-1 text-text-dark/70">
                    Tawarkan harga alternatif yang lebih menguntungkan untuk biaya produksi kelompok tani.
                  </p>
                </div>
              </label>

              {/* Counter Input Box (Expanded when counter selected) */}
              {responseMode === 'counter' && (
                <div className="mt-4 pl-7 space-y-3 pt-3 border-t border-border/70">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-primary mb-1">
                        Harga Counter Usulan Anda (/kg) *
                      </label>
                      <div className="relative">
                        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-secondary">
                          Rp
                        </span>
                        <input
                          type="number"
                          step={1000}
                          value={counterPrice || ''}
                          onChange={(e) => setCounterPrice(Number(e.target.value))}
                          required
                          className="w-full rounded-xl border border-border bg-white pl-10 pr-12 py-2.5 text-sm font-mono font-bold text-primary focus:border-primary focus:outline-none"
                        />
                        <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-muted">
                          / kg
                        </span>
                      </div>
                    </div>

                    <div className="rounded-xl border border-border bg-cream/40 p-3 text-xs space-y-1">
                      <div className="flex justify-between">
                        <span className="text-muted">Total Nilai Counter:</span>
                        <span className="font-serif text-base font-bold text-primary">
                          {formatPrice(counterTotal)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted">Selisih vs Tawaran Awal:</span>
                        <span className="font-mono font-semibold text-caramel">
                          {difference >= 0 ? `+${formatPrice(difference)}` : formatPrice(difference)} / kg
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Tolak Permintaan Ini */}
            <label
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-all',
                responseMode === 'reject'
                  ? 'border-rose-300 bg-rose-50/50 ring-1 ring-rose-300'
                  : 'border-border hover:bg-cream/40'
              )}
            >
              <input
                type="radio"
                name="responseOption"
                checked={responseMode === 'reject'}
                onChange={() => setResponseMode('reject')}
                className="mt-1 h-4 w-4 text-rose-600 focus:ring-rose-500 accent-rose-600"
              />
              <div className="text-xs">
                <span className="font-bold text-rose-900 text-sm block">
                  Tolak Permintaan Negosiasi Ini
                </span>
                <p className="mt-1 text-rose-800/80">
                  Hentikan negosiasi jika kapasitas stok habis atau harga yang diajukan tidak dapat diakomodasi.
                </p>
              </div>
            </label>
          </div>

          {/* Action Button */}
          <div className="flex justify-end gap-3 pt-4 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="lg"
              onClick={() => router.push('/seller/dashboard')}
            >
              Batal
            </Button>

            <Button
              type="submit"
              variant={responseMode === 'reject' ? 'danger' : 'primary'}
              size="lg"
              isLoading={isSubmitting}
              rightIcon={<ArrowRight className="h-4 w-4" />}
              className="px-8 shadow-md"
            >
              <span>
                {responseMode === 'accept'
                  ? 'Kirim Persetujuan Harga'
                  : responseMode === 'counter'
                  ? 'Kirim Harga Tandingan'
                  : 'Konfirmasi Tolak Permintaan'}
              </span>
            </Button>
          </div>
        </form>
      ) : (
        /* Read-only if already agreed */
        <div className="rounded-2xl border border-emerald-300 bg-emerald-50 p-6 text-emerald-950 text-xs">
          <div className="flex items-center gap-2 font-bold text-base text-emerald-900 mb-1">
            <CheckCircle2 className="h-5 w-5 text-emerald-700" />
            <span>Negosiasi Selesai &amp; Disepakati</span>
          </div>
          <p>
            Harga final sebesar {formatPrice(rfq.finalPricePerKg ?? rfq.offeredPricePerKg)}/kg telah disetujui bersama.
            Kontrak dagang No. FLJ-2026-{rfq.id.replace('rfq-', '').toUpperCase()} telah diterbitkan.
          </p>
        </div>
      )}

      {/* Reject Confirmation Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Konfirmasi Penolakan RFQ"
        size="sm"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center gap-3 rounded-xl bg-rose-50 p-3 text-rose-800 border border-rose-200">
            <AlertTriangle className="h-5 w-5 shrink-0 text-rose-600" />
            <p>
              Apakah Anda yakin ingin menolak permintaan negosiasi dari <strong>{rfq.buyerName}</strong>?
              Tindakan ini akan menghentikan sesi penawaran ini.
            </p>
          </div>

          <div className="pt-3 flex justify-end gap-2 border-t border-border">
            <Button
              variant="outline"
              size="md"
              onClick={() => setRejectModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              variant="danger"
              size="md"
              onClick={handleConfirmReject}
            >
              Ya, Tolak Permintaan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

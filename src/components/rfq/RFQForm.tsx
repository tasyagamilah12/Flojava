'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/product';
import { useRFQStore } from '@/stores/useRFQStore';
import { formatPrice, formatWeight, calcTieredPrice } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import {
  Calculator,
  ArrowRight,
  Package,
  AlertCircle,
  CheckCircle2,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export interface RFQFormProps {
  product: Product;
  isSampleMode?: boolean;
}

export function RFQForm({ product, isSampleMode = false }: RFQFormProps) {
  const router = useRouter();
  const submitRFQ = useRFQStore((s) => s.submitRFQ);

  const [sampleRequested, setSampleRequested] = useState(isSampleMode);
  const [requestedKg, setRequestedKg] = useState<number>(
    isSampleMode ? 1 : Math.max(product.minOrderKg, 100)
  );

  // Suggested starting offer (e.g. 5-10% below standard catalog price)
  const defaultOfferPrice = useMemo(() => {
    return Math.round(product.price * 0.95);
  }, [product.price]);

  const [offeredPrice, setOfferedPrice] = useState<number>(defaultOfferPrice);
  const [notes, setNotes] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Catalog baseline price for the requested quantity
  const catalogPriceForVolume = useMemo(() => {
    if (sampleRequested && requestedKg === 1) {
      return product.price;
    }
    return calcTieredPrice(product.tieredPricing, requestedKg);
  }, [product.price, product.tieredPricing, requestedKg, sampleRequested]);

  // Calculations
  const totalOfferedValue = requestedKg * offeredPrice;
  const catalogTotalValue = requestedKg * catalogPriceForVolume;
  const savings = Math.max(0, catalogTotalValue - totalOfferedValue);
  const savingsPercent =
    catalogTotalValue > 0 ? ((savings / catalogTotalValue) * 100).toFixed(1) : '0';

  // Validation
  const isQuantityValid = sampleRequested ? requestedKg >= 1 : requestedKg >= product.minOrderKg;
  const isPriceValid = offeredPrice > 0;
  const canSubmit = isQuantityValid && isPriceValid && !isSubmitting;

  const handleSampleToggle = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const checked = e.target.checked;
      setSampleRequested(checked);
      if (checked) {
        setRequestedKg(1);
      } else {
        setRequestedKg(product.minOrderKg);
      }
    },
    [product.minOrderKg]
  );

  const handleSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!canSubmit) return;

      setIsSubmitting(true);

      const newId = submitRFQ({
        productId: product.id,
        productName: product.name,
        buyerName: 'Kala Cerita Roastery (Anda)',
        sellerName: `Koperasi Petani ${product.origin.region.split(',')[0]}`,
        requestedKg,
        offeredPricePerKg: offeredPrice,
        notes,
        sampleRequested,
      });

      setToastMessage('Penawaran negosiasi berhasil dikirim ke Koperasi Petani!');

      setTimeout(() => {
        router.push(`/rfq/${newId}`);
      }, 700);
    },
    [canSubmit, submitRFQ, product, requestedKg, offeredPrice, notes, sampleRequested, router]
  );

  return (
    <form onSubmit={handleSubmit} className="relative space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl bg-emerald-700 px-5 py-3 text-white shadow-2xl animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* Product Reference Card */}
      <div className="flex items-center gap-4 rounded-2xl border border-border bg-cream/40 p-4">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-primary text-white">
          <Package className="h-6 w-6" aria-hidden="true" />
        </div>
        <div className="flex-1 min-w-0">
          <span className="text-[11px] font-bold uppercase tracking-wider text-caramel block">
            {product.origin.region} · {product.category}
          </span>
          <h2 className="font-serif text-lg font-bold text-primary truncate">
            {product.name}
          </h2>
          <div className="text-xs text-text-dark/70 flex gap-3 mt-0.5">
            <span>
              Katalog: <strong>{formatPrice(product.price)}/kg</strong>
            </span>
            <span>·</span>
            <span>
              Min. Order: <strong>{formatWeight(product.minOrderKg)}</strong>
            </span>
          </div>
        </div>
      </div>

      {/* Input Group: Quantity and Offered Price */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {/* Quantity (kg) */}
        <div>
          <label htmlFor="quantity-input" className="block text-xs font-bold text-primary mb-1.5">
            Jumlah Pesanan (kg) *
          </label>
          <div className="relative">
            <input
              id="quantity-input"
              type="number"
              min={sampleRequested ? 1 : product.minOrderKg}
              max={product.stockKg > 0 ? product.stockKg : 50000}
              value={requestedKg || ''}
              disabled={sampleRequested}
              onChange={(e) => setRequestedKg(Number(e.target.value))}
              required
              className={cn(
                'w-full rounded-xl border border-border bg-white px-4 py-3 text-sm font-mono font-semibold text-text-dark shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary',
                sampleRequested && 'bg-cream/70 text-muted cursor-not-allowed'
              )}
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
              kg
            </span>
          </div>
          <span className="text-[11px] text-muted mt-1 block">
            {sampleRequested
              ? 'Terkunci 1 kg untuk permintaan uji sampel laboratorium/roasting.'
              : `Batas minimum order katalog: ${formatWeight(product.minOrderKg)}`}
          </span>
        </div>

        {/* Offered Price (/kg) */}
        <div>
          <label htmlFor="price-input" className="block text-xs font-bold text-primary mb-1.5">
            Harga yang Anda Tawarkan (/kg) *
          </label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-xs font-bold text-secondary">
              Rp
            </span>
            <input
              id="price-input"
              type="number"
              step={1000}
              min={1000}
              value={offeredPrice || ''}
              onChange={(e) => setOfferedPrice(Number(e.target.value))}
              required
              className="w-full rounded-xl border border-border bg-white pl-11 pr-14 py-3 text-sm font-mono font-semibold text-text-dark shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-xs font-semibold text-muted">
              / kg
            </span>
          </div>
          <span className="text-[11px] text-muted mt-1 block">
            Harga katalog tier volume ini: {formatPrice(catalogPriceForVolume)}/kg
          </span>
        </div>
      </div>

      {/* Live Calculation Card: Ringkasan Penawaran */}
      <div className="rounded-2xl border border-caramel/40 bg-gradient-to-br from-[#FDFBF7] to-cream/60 p-5 shadow-sm">
        <div className="flex items-center justify-between border-b border-border/80 pb-3 mb-3">
          <div className="flex items-center gap-2">
            <Calculator className="h-4 w-4 text-caramel" aria-hidden="true" />
            <h3 className="font-serif text-base font-bold text-primary">
              Ringkasan Nilai Penawaran (Live)
            </h3>
          </div>
          <span className="rounded-full bg-caramel/15 px-2.5 py-0.5 text-[10px] font-bold text-caramel uppercase">
            Estimasi
          </span>
        </div>

        <div className="space-y-2 text-xs">
          <div className="flex justify-between text-text-dark/80">
            <span>Kuantitas Diajukan:</span>
            <span className="font-mono font-bold text-text-dark">{formatWeight(requestedKg)}</span>
          </div>

          <div className="flex justify-between text-text-dark/80">
            <span>Harga Tawaran Anda:</span>
            <span className="font-mono font-bold text-text-dark">
              {formatPrice(offeredPrice)} / kg
            </span>
          </div>

          <div className="flex justify-between items-baseline pt-2 border-t border-border/60">
            <span className="text-sm font-bold text-primary">Total Nilai Kontrak:</span>
            <span className="font-serif text-2xl font-bold text-primary">
              {formatPrice(totalOfferedValue)}
            </span>
          </div>

          {savings > 0 && (
            <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-emerald-800 font-medium">
              <span className="flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-emerald-600" aria-hidden="true" />
                <span>Efisiensi terhadap harga katalog:</span>
              </span>
              <span className="font-mono font-bold">
                {formatPrice(savings)} ({savingsPercent}%)
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Notes / Special Instructions */}
      <div>
        <label htmlFor="notes-textarea" className="block text-xs font-bold text-primary mb-1.5">
          Catatan &amp; Kebutuhan Khusus (Opsional)
        </label>
        <textarea
          id="notes-textarea"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Contoh: Kebutuhan pengiriman bertahap (split shipment), spesifikasi kemasan GrainPro, atau jadwal pengiriman perdana..."
          className="w-full rounded-xl border border-border bg-white p-3.5 text-sm text-text-dark shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary placeholder:text-muted"
        />
      </div>

      {/* Checkbox: Sample 1 kg */}
      <div className="rounded-xl border border-border bg-white p-4">
        <label className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            checked={sampleRequested}
            onChange={handleSampleToggle}
            className="mt-0.5 h-4 w-4 rounded text-primary focus:ring-primary accent-primary"
          />
          <div className="text-xs">
            <span className="font-semibold text-text-dark block">
              Saya ingin meminta sampel 1 kg terlebih dahulu sebelum mengonfirmasi order utama
            </span>
            <span className="text-muted text-[11px] block mt-0.5">
              Kelompok tani akan mengirimkan batch uji 1 kg untuk cupping laboratorium roastery Anda.
            </span>
          </div>
        </label>
      </div>

      {/* Validation alert if invalid */}
      {!isQuantityValid && (
        <div className="flex items-center gap-2 rounded-xl bg-amber-50 p-3 text-xs text-amber-800 border border-amber-200">
          <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
          <span>
            Minimal kuantitas untuk penawaran komoditas ini adalah {formatWeight(product.minOrderKg)}.
          </span>
        </div>
      )}

      {/* Form Actions */}
      <div className="flex items-center justify-between gap-4 pt-4 border-t border-border">
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => router.back()}
        >
          Batal
        </Button>

        <Button
          type="submit"
          variant="primary"
          size="lg"
          disabled={!canSubmit}
          isLoading={isSubmitting}
          rightIcon={<ArrowRight className="h-4 w-4" />}
          className="px-8 shadow-lg hover:shadow-xl"
        >
          <span>Kirim Penawaran RFQ</span>
        </Button>
      </div>
    </form>
  );
}

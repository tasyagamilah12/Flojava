'use client';

import React, { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { useProductStore } from '@/stores/useProductStore';
import { useReservationStore } from '@/stores/useReservationStore';
import { useClockStore, getNow } from '@/stores/useClockStore';
import { getAvailable, getReservedQty } from '@/services/stockService';
import { CHECKOUT_RESERVATION_TTL_MS } from '@/utils/constants';
import { Clock, Lock, RotateCcw, ArrowRight, CheckCircle2, AlertCircle } from 'lucide-react';

export function StockDemoPanel() {
  const router = useRouter();
  const products = useProductStore((s) => s.products);
  const { reservations, reserveSingle, sweep, resetAll } = useReservationStore();
  const { offsetMs, advance, reset: resetClock } = useClockStore();

  const retailProducts = useMemo(
    () => products.filter((p) => p.listingType === 'b2c-retail' && p.variants?.length),
    [products]
  );

  const [selectedProductId, setSelectedProductId] = useState<string>(
    retailProducts[0]?.id ?? ''
  );
  const selectedProduct = retailProducts.find((p) => p.id === selectedProductId) ?? retailProducts[0];

  const [selectedVariantId, setSelectedVariantId] = useState<string>(
    selectedProduct?.variants?.[0]?.id ?? ''
  );
  const selectedVariant =
    selectedProduct?.variants?.find((v) => v.id === selectedVariantId) ??
    selectedProduct?.variants?.[0];

  const [holdQty, setHoldQty] = useState<number>(2);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const now = getNow();
  const stockKey = {
    productId: selectedProduct?.id ?? '',
    variantId: selectedVariant?.id,
  };

  const totalStock = selectedVariant?.stock ?? 0;
  const reservedQty = selectedProduct && selectedVariant ? getReservedQty(reservations, stockKey, now) : 0;
  const availableQty = selectedProduct && selectedVariant ? getAvailable(totalStock, reservations, stockKey, now) : 0;

  const handleSimulateHold = () => {
    if (!selectedProduct || !selectedVariant) return;
    const res = reserveSingle({
      key: stockKey,
      ownerId: `demo-other-buyer-${Date.now()}`,
      quantity: holdQty,
      source: 'checkout',
      ttlMs: CHECKOUT_RESERVATION_TTL_MS,
      refId: 'demo-competitor',
    });

    if (res.ok) {
      setFeedback({
        type: 'ok',
        text: `Berhasil! Pembeli lain menahan ${holdQty} unit (${selectedProduct.shortName} ${selectedVariant.size}${selectedVariant.unit}) selama 15 menit.`,
      });
    } else {
      setFeedback({
        type: 'err',
        text: `Gagal menahan ${holdQty} unit. Stok tersedia saat ini hanya ${res.available} unit.`,
      });
    }
  };

  const handleAdvanceTime = (minutes: number) => {
    advance(minutes * 60 * 1000);
    sweep();
    setFeedback({
      type: 'ok',
      text: `Waktu dipercepat +${minutes} menit. Reservasi kedaluwarsa otomatis dilepas.`,
    });
  };

  const handleReset = () => {
    resetClock();
    resetAll();
    setFeedback({ type: 'ok', text: 'Jam sistem & semua reservasi stok berhasil di-reset.' });
  };

  if (!selectedProduct || !selectedVariant) return null;

  return (
    <div className="mt-12 rounded-2xl border border-amber-300 bg-amber-50/60 p-6 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-amber-200/80 pb-4">
        <div>
          <span className="rounded bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-900">
            PHASE 5C — ANTI-OVERSELLING ENGINE
          </span>
          <h2 className="mt-1 font-serif text-xl font-bold text-primary">
            Panel Uji Stok &amp; Time-Travel
          </h2>
          <p className="text-xs text-text-dark/75">
            Simulasikan pembeli lain menahan unit terakhir, lalu majukan waktu +15 menit untuk melihat stok kembali tersedia.
          </p>
        </div>

        <button
          type="button"
          onClick={() => router.push('/checkout')}
          className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-white shadow-sm hover:bg-[#152e22] transition-colors"
        >
          <span>Uji di /checkout</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>

      {/* Pilihan Produk & Varian + Status Stok */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-muted">Produk B2C</label>
          <select
            value={selectedProduct.id}
            onChange={(e) => {
              const prod = retailProducts.find((p) => p.id === e.target.value);
              setSelectedProductId(e.target.value);
              setSelectedVariantId(prod?.variants?.[0]?.id ?? '');
              setFeedback(null);
            }}
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-primary"
          >
            {retailProducts.map((p) => (
              <option key={p.id} value={p.id}>
                {p.shortName}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[11px] font-bold uppercase text-muted">Kemasan</label>
          <select
            value={selectedVariant.id}
            onChange={(e) => {
              setSelectedVariantId(e.target.value);
              setFeedback(null);
            }}
            className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-primary"
          >
            {selectedProduct.variants?.map((v) => (
              <option key={v.id} value={v.id}>
                {v.size}{v.unit}
              </option>
            ))}
          </select>
        </div>

        {/* Metrik Stok Real-time */}
        <div className="grid grid-cols-3 gap-2 rounded-xl border border-border bg-white p-2.5 text-center">
          <div>
            <span className="block text-[10px] text-muted">Total</span>
            <strong className="font-mono text-sm text-primary">{totalStock}</strong>
          </div>
          <div className="border-x border-border">
            <span className="block text-[10px] text-amber-700">Ditahan</span>
            <strong className="font-mono text-sm text-amber-600">{reservedQty}</strong>
          </div>
          <div>
            <span className="block text-[10px] text-emerald-700">Tersedia</span>
            <strong className="font-mono text-sm text-emerald-600">{availableQty}</strong>
          </div>
        </div>
      </div>

      {/* Kontrol Simulasi */}
      <div className="flex flex-wrap items-center gap-2.5 pt-1">
        <div className="flex items-center gap-1.5 rounded-xl border border-border bg-white px-2.5 py-1.5">
          <input
            type="number"
            min={1}
            max={20}
            value={holdQty}
            onChange={(e) => setHoldQty(Math.max(1, Number(e.target.value)))}
            className="w-12 text-center font-mono text-xs font-bold text-primary focus:outline-none"
          />
          <button
            type="button"
            onClick={handleSimulateHold}
            className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-amber-700 transition-colors"
          >
            <Lock className="h-3.5 w-3.5" />
            <span>Tahan Stok (Pembeli Lain)</span>
          </button>
        </div>

        <button
          type="button"
          onClick={() => handleAdvanceTime(5)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-bold text-primary hover:bg-cream transition-colors"
        >
          <Clock className="h-3.5 w-3.5 text-caramel" />
          <span>+5 Menit</span>
        </button>

        <button
          type="button"
          onClick={() => handleAdvanceTime(15)}
          className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-bold text-primary hover:bg-cream transition-colors"
        >
          <Clock className="h-3.5 w-3.5 text-caramel" />
          <span>+15 Menit (Expire)</span>
        </button>

        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-white px-3 py-2 text-xs font-semibold text-red-700 hover:bg-red-50 transition-colors"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset ({Math.round(offsetMs / 60000)}m)</span>
        </button>
      </div>

      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold ${
            feedback.type === 'ok'
              ? 'bg-emerald-100/80 text-emerald-900'
              : 'bg-red-100/80 text-red-900'
          }`}
        >
          {feedback.type === 'ok' ? (
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0 text-red-700" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}
    </div>
  );
}

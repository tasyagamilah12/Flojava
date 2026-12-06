'use client';

import React, { useState, useCallback, useId } from 'react';
import { PackagingVariant } from '@/types/product';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { Minus, Plus, Package, ShoppingCart, CheckCircle2 } from 'lucide-react';

interface RetailVariantSelectorProps {
  variants: PackagingVariant[];
  onSelect: (variant: PackagingVariant, qty: number) => void;
  className?: string;
}

function formatVariantLabel(v: PackagingVariant): string {
  if (v.unit === 'g') return `${v.size}g`;
  if (v.unit === 'kg') return `${v.size} kg`;
  return `${v.size} pcs`;
}

export function RetailVariantSelector({
  variants,
  onSelect,
  className,
}: RetailVariantSelectorProps) {
  const uid = useId();
  const [selectedId, setSelectedId] = useState<string>(variants[0]?.id ?? '');
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = variants.find((v) => v.id === selectedId) ?? variants[0];
  const total = selected ? selected.price * quantity : 0;

  const handleVariantSelect = useCallback((id: string) => {
    setSelectedId(id);
    setQuantity(1);
    setAdded(false);
  }, []);

  const increment = useCallback(() => {
    if (!selected) return;
    setQuantity((q) => Math.min(q + 1, selected.stock));
    setAdded(false);
  }, [selected]);

  const decrement = useCallback(() => {
    setQuantity((q) => Math.max(q - 1, 1));
    setAdded(false);
  }, []);

  const handleAddToCart = useCallback(() => {
    if (!selected) return;
    onSelect(selected, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }, [selected, quantity, onSelect]);

  if (!variants.length) return null;

  return (
    <div className={cn('space-y-5', className)}>
      {/* Variant Chip Selector */}
      <div>
        <p
          id={`${uid}-label`}
          className="mb-2.5 text-xs font-bold uppercase tracking-widest text-muted"
        >
          Pilih Kemasan
        </p>
        <div
          role="radiogroup"
          aria-labelledby={`${uid}-label`}
          className="flex flex-wrap gap-2.5"
        >
          {variants.map((v) => {
            const isSelected = v.id === selectedId;
            const isOutOfStock = v.stock === 0;
            return (
              <button
                key={v.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                aria-label={`Kemasan ${formatVariantLabel(v)}, harga ${formatPrice(v.price)}`}
                disabled={isOutOfStock}
                onClick={() => handleVariantSelect(v.id)}
                className={cn(
                  'group relative flex flex-col items-center gap-0.5 rounded-2xl border-2 px-4 py-3 text-center transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/50',
                  isSelected
                    ? 'border-primary bg-primary text-white shadow-md'
                    : isOutOfStock
                    ? 'border-border bg-cream/50 text-muted cursor-not-allowed opacity-50'
                    : 'border-border bg-white text-text-dark hover:border-caramel hover:shadow-sm cursor-pointer'
                )}
              >
                <span className={cn('font-serif text-base font-bold leading-none', isSelected ? 'text-white' : 'text-primary')}>
                  {formatVariantLabel(v)}
                </span>
                <span className={cn('text-[11px] font-semibold', isSelected ? 'text-white/80' : 'text-caramel')}>
                  {formatPrice(v.price)}
                </span>
                {v.stock <= 10 && !isOutOfStock && (
                  <span className="absolute -top-1.5 -right-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[8px] font-bold text-white shadow-sm">
                    Sisa {v.stock}
                  </span>
                )}
                {v.sku && (
                  <span className={cn('mt-0.5 font-mono text-[9px]', isSelected ? 'text-white/50' : 'text-muted')}>
                    {v.sku}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Quantity Stepper */}
      <div className="flex items-center gap-4">
        <p className="text-xs font-bold uppercase tracking-widest text-muted">Jumlah</p>
        <div className="flex items-center rounded-xl border border-border bg-white shadow-sm overflow-hidden">
          <button
            type="button"
            onClick={decrement}
            disabled={quantity <= 1}
            aria-label="Kurangi jumlah"
            className="flex h-9 w-9 items-center justify-center text-primary transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:text-muted"
          >
            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
          <span
            className="min-w-[2.5rem] text-center font-mono text-sm font-bold text-primary"
            aria-live="polite"
            aria-atomic="true"
          >
            {quantity}
          </span>
          <button
            type="button"
            onClick={increment}
            disabled={!selected || quantity >= selected.stock}
            aria-label="Tambah jumlah"
            className="flex h-9 w-9 items-center justify-center text-primary transition-colors hover:bg-cream disabled:cursor-not-allowed disabled:text-muted"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
        {selected && (
          <span className="text-xs text-muted">
            Stok: <strong className="text-text-dark">{selected.stock}</strong> unit tersedia
          </span>
        )}
      </div>

      {/* Live Total Calculation Panel */}
      {selected && (
        <div className="rounded-2xl border border-border bg-cream/60 px-5 py-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-muted">
            <span className="flex items-center gap-1.5">
              <Package className="h-3.5 w-3.5" aria-hidden="true" />
              {formatVariantLabel(selected)} &times; {quantity}
            </span>
            <span className="font-mono font-semibold text-text-dark">
              {formatPrice(selected.price)} &times; {quantity}
            </span>
          </div>
          <div className="flex items-center justify-between border-t border-border/60 pt-2">
            <span className="text-xs font-bold uppercase tracking-widest text-primary">Total Harga</span>
            <span className="font-serif text-xl font-bold text-primary" aria-live="polite">
              {formatPrice(total)}
            </span>
          </div>
        </div>
      )}

      {/* Add to Cart Button */}
      <button
        type="button"
        onClick={handleAddToCart}
        disabled={!selected || selected.stock === 0}
        aria-label={`Tambah ${quantity} unit ${selected ? formatVariantLabel(selected) : ''} ke keranjang`}
        className={cn(
          'w-full inline-flex items-center justify-center gap-2.5 rounded-2xl px-6 py-4 text-sm font-bold transition-all duration-200 shadow-sm',
          added
            ? 'bg-emerald-600 text-white scale-[0.99] shadow-md'
            : !selected || selected.stock === 0
            ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed shadow-none'
            : 'bg-primary text-white hover:bg-[#152e22] hover:shadow-lg active:scale-[0.98]'
        )}
      >
        {added ? (
          <>
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Ditambahkan ke Keranjang!</span>
          </>
        ) : (
          <>
            <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            <span>Tambah ke Keranjang &mdash; {formatPrice(total)}</span>
          </>
        )}
      </button>
    </div>
  );
}

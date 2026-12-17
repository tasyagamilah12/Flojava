'use client';

import React, { useState, useMemo } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCartStore } from '@/stores/useCartStore';
import { useProductStore } from '@/stores/useProductStore';
import { useRoleStore } from '@/stores/useRoleStore';
import { formatPrice } from '@/utils/formatters';
import { ShoppingBag, Trash2, ArrowRight } from 'lucide-react';

export default function CartPage() {
  const router = useRouter();
  const { items, updateQty, removeItem } = useCartStore();
  const products = useProductStore((s) => s.products);
  const currentUser = useRoleStore((s) => s.currentUser);

  const [selectedKeys, setSelectedKeys] = useState<string[]>(() =>
    items.map((i) => `${i.productId}::${i.variantId}`)
  );

  const detailedItems = useMemo(
    () =>
      items.map((item) => {
        const key = `${item.productId}::${item.variantId}`;
        const product = products.find((p) => p.id === item.productId);
        const variant = product?.variants?.find((v) => v.id === item.variantId);
        const unitPrice = variant?.price ?? product?.price ?? 0;
        return {
          ...item,
          key,
          productName: product?.name ?? 'Produk Flojava',
          slug: product?.slug ?? '',
          variantLabel: variant ? `${variant.size}${variant.unit}` : 'Standar',
          unitPrice,
        };
      }),
    [items, products]
  );

  const allSelected =
    detailedItems.length > 0 && detailedItems.every((i) => selectedKeys.includes(i.key));

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedKeys([]);
    } else {
      setSelectedKeys(detailedItems.map((i) => i.key));
    }
  };

  const toggleOne = (key: string) => {
    setSelectedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const selectedItems = detailedItems.filter((i) => selectedKeys.includes(i.key));
  const selectedTotal = selectedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

  const handleCheckout = () => {
    if (!currentUser) {
      router.push('/login?redirect=/checkout&requiredRole=buyer');
      return;
    }
    if (selectedItems.length === 0) return;
    router.push('/checkout');
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-primary">Keranjang Saya</h1>
        <Link href="/marketplace" className="text-xs font-semibold text-secondary hover:text-caramel">
          &larr; Lanjut Belanja
        </Link>
      </div>

      {detailedItems.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-14 text-center space-y-3">
          <ShoppingBag className="mx-auto h-12 w-12 text-muted/40" />
          <p className="text-sm font-medium text-muted">Keranjang belanja Anda masih kosong.</p>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white hover:bg-[#152e22]"
          >
            Jelajahi Produk
          </Link>
        </div>
      ) : (
        <>
          <div className="rounded-3xl border border-border bg-white overflow-hidden shadow-sm">
            {/* Header Kolom */}
            <div className="grid grid-cols-12 items-center border-b border-border bg-cream/40 px-5 py-3 text-xs font-bold text-muted">
              <div className="col-span-6 flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={toggleSelectAll}
                  className="h-4 w-4 accent-primary rounded"
                />
                <span>Produk</span>
              </div>
              <div className="col-span-2 text-center">Harga Satuan</div>
              <div className="col-span-2 text-center">Kuantitas</div>
              <div className="col-span-2 text-right">Total &amp; Aksi</div>
            </div>

            {/* Daftar Item */}
            <div className="divide-y divide-border/70">
              {detailedItems.map((item) => (
                <div key={item.key} className="grid grid-cols-12 items-center gap-2 px-5 py-4">
                  <div className="col-span-6 flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedKeys.includes(item.key)}
                      onChange={() => toggleOne(item.key)}
                      className="h-4 w-4 accent-primary rounded shrink-0"
                    />
                    <div>
                      <Link
                        href={`/product/${item.slug}`}
                        className="text-sm font-bold text-primary hover:text-caramel"
                      >
                        {item.productName}
                      </Link>
                      <p className="text-xs text-muted">Variasi: {item.variantLabel}</p>
                    </div>
                  </div>

                  <div className="col-span-2 text-center font-mono text-xs font-semibold text-text-dark">
                    {formatPrice(item.unitPrice)}
                  </div>

                  <div className="col-span-2 flex justify-center">
                    <div className="inline-flex items-center rounded-lg border border-border bg-white">
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.variantId, item.quantity - 1)}
                        className="px-2.5 py-1 text-xs font-bold text-primary hover:bg-cream"
                      >
                        -
                      </button>
                      <span className="px-2.5 font-mono text-xs font-bold">{item.quantity}</span>
                      <button
                        type="button"
                        onClick={() => updateQty(item.productId, item.variantId, item.quantity + 1)}
                        className="px-2.5 py-1 text-xs font-bold text-primary hover:bg-cream"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="col-span-2 flex flex-col items-end gap-1">
                    <span className="font-mono text-sm font-bold text-primary">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-600 hover:underline"
                    >
                      <Trash2 className="h-3 w-3" /> Hapus
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="sticky bottom-4 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-white px-6 py-4 shadow-xl">
            <div className="flex items-center gap-3 text-xs font-semibold text-text-dark">
              <input
                type="checkbox"
                checked={allSelected}
                onChange={toggleSelectAll}
                className="h-4 w-4 accent-primary rounded"
              />
              <span>Pilih Semua ({detailedItems.length})</span>
            </div>

            <div className="flex items-center gap-5">
              <div className="text-right">
                <p className="text-[11px] text-muted">Total ({selectedItems.length} produk):</p>
                <p className="font-serif text-xl font-bold text-primary">{formatPrice(selectedTotal)}</p>
              </div>
              <button
                type="button"
                disabled={selectedItems.length === 0}
                onClick={handleCheckout}
                className="inline-flex items-center gap-2 rounded-xl bg-caramel px-6 py-3 text-sm font-bold text-white shadow hover:bg-[#b56e30] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed transition-colors"
              >
                <span>Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

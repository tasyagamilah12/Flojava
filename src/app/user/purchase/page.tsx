'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { useOrderStore, OrderStatus } from '@/stores/useOrderStore';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { Package, ShoppingBag } from 'lucide-react';

const STATUS_TABS: { key: 'semua' | OrderStatus; label: string }[] = [
  { key: 'semua', label: 'Semua' },
  { key: 'belum_bayar', label: 'Belum Bayar' },
  { key: 'dikemas', label: 'Sedang Dikemas' },
  { key: 'dikirim', label: 'Dikirim' },
  { key: 'selesai', label: 'Selesai' },
  { key: 'dibatalkan', label: 'Dibatalkan' },
];

export default function UserPurchasePage() {
  const router = useRouter();
  const currentUser = useRoleStore((s) => s.currentUser);
  const orders = useOrderStore((s) => s.orders);
  const [activeTab, setActiveTab] = useState<'semua' | OrderStatus>('semua');

  useEffect(() => {
    if (!currentUser) {
      router.replace('/login?redirect=/user/purchase');
    }
  }, [currentUser, router]);

  if (!currentUser) return null;

  const userOrders = orders.filter(
    (o) => o.userId === currentUser.id && (activeTab === 'semua' || o.status === activeTab)
  );

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="font-serif text-3xl font-bold text-primary">Pesanan Saya</h1>
        <Link href="/user/profile" className="text-xs font-semibold text-secondary hover:text-caramel">
          &larr; Kembali ke Akun Saya
        </Link>
      </div>

      {/* Status Tabs */}
      <div className="flex overflow-x-auto gap-1 rounded-2xl border border-border bg-white p-1.5">
        {STATUS_TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setActiveTab(t.key)}
            className={cn(
              'whitespace-nowrap rounded-xl px-4 py-2 text-xs font-bold transition-colors',
              activeTab === t.key ? 'bg-primary text-white' : 'text-muted hover:text-primary'
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {userOrders.length === 0 ? (
        <div className="rounded-3xl border border-border bg-white p-14 text-center space-y-3">
          <ShoppingBag className="mx-auto h-10 w-10 text-muted/40" />
          <p className="text-sm font-medium text-muted">Belum ada pesanan pada status ini.</p>
          <Link
            href="/marketplace"
            className="inline-flex rounded-xl bg-primary px-5 py-2.5 text-xs font-bold text-white"
          >
            Mulai Belanja
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {userOrders.map((order) => (
            <div key={order.id} className="rounded-3xl border border-border bg-white p-6 space-y-4 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3 text-xs">
                <div className="flex items-center gap-2 font-bold text-primary">
                  <Package className="h-4 w-4 text-secondary" />
                  <span>{order.id}</span>
                </div>
                <span className="rounded-full bg-cream px-3 py-1 font-bold uppercase text-caramel">
                  {order.status.replace('_', ' ')}
                </span>
              </div>

              <div className="space-y-2">
                {order.items.map((item, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div>
                      <p className="font-bold text-text-dark">{item.productName}</p>
                      <p className="text-muted">
                        Variasi: {item.variantLabel} &bull; x{item.quantity}
                      </p>
                    </div>
                    <span className="font-mono font-bold text-primary">
                      {formatPrice(item.unitPrice * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-xs">
                <span className="text-muted">{order.shippingMethod} &bull; {order.paymentMethod}</span>
                <div>
                  <span className="text-muted mr-2">Total Pesanan:</span>
                  <span className="font-serif text-lg font-bold text-primary">{formatPrice(order.total)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

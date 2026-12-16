'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { useCartStore } from '@/stores/useCartStore';
import { useProductStore } from '@/stores/useProductStore';
import { MessageSquare, LogIn, CheckCircle2, Smartphone, ArrowRight } from 'lucide-react';

export function GrowthFeaturesPanel() {
  const router = useRouter();
  const { setRole } = useRoleStore();
  const { items, addItem } = useCartStore();
  const products = useProductStore((s) => s.products);

  const [ssoUser, setSsoUser] = useState<{ name: string; email: string } | null>(null);
  const [waSent, setWaSent] = useState(false);

  const handleGoogleDemoLogin = () => {
    setRole('buyer');
    setSsoUser({
      name: 'Kala Cerita Roastery (Google SSO)',
      email: 'procurement@kalacerita.id',
    });
  };

  const handleTriggerAbandonedCartWA = () => {
    if (items.length === 0) {
      const sample = products.find((p) => p.listingType === 'b2c-retail' && p.variants?.length);
      if (sample?.variants?.[0]) {
        addItem(sample.id, sample.variants[0].id, 1);
      }
    }
    setWaSent(true);
  };

  return (
    <div className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2">
      {/* Phase 5D: Google SSO */}
      <div className="rounded-2xl border border-blue-200 bg-blue-50/50 p-5 space-y-3">
        <span className="rounded bg-blue-500/15 px-2 py-0.5 text-[10px] font-bold text-blue-800">
          PHASE 5D — GOOGLE OAUTH SSO
        </span>
        <h3 className="font-serif text-lg font-bold text-primary">Simulasi Login SSO Google</h3>
        <p className="text-xs text-text-dark/75">
          Otentikasi satu klik menggunakan akun Google terverifikasi untuk mempercepat onboarding roastery.
        </p>

        {ssoUser ? (
          <div className="flex items-center gap-2 rounded-xl bg-white p-3 border border-blue-200 text-xs">
            <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
            <div>
              <p className="font-bold text-primary">{ssoUser.name}</p>
              <p className="text-muted">{ssoUser.email}</p>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={handleGoogleDemoLogin}
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-white px-4 py-2.5 text-xs font-bold text-text-dark shadow-sm hover:bg-gray-50"
          >
            <LogIn className="h-4 w-4 text-blue-600" />
            <span>Continue with Google (Demo)</span>
          </button>
        )}
      </div>

      {/* Phase 5G: Abandoned Cart + WA */}
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-5 space-y-3">
        <span className="rounded bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-800">
          PHASE 5G — RETENTION &amp; WHATSAPP BOT
        </span>
        <h3 className="font-serif text-lg font-bold text-primary">Abandoned Cart + Notifikasi WA</h3>
        <p className="text-xs text-text-dark/75">
          Deteksi keranjang tertinggal dan kirim pengingat otomatis berisi tautan checkout &amp; kupon khusus ke WhatsApp pembeli.
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleTriggerAbandonedCartWA}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700"
          >
            <MessageSquare className="h-3.5 w-3.5" />
            <span>Kirim Pengingat WA</span>
          </button>

          {waSent && (
            <button
              type="button"
              onClick={() => router.push('/checkout')}
              className="inline-flex items-center gap-1 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs font-bold text-emerald-800 hover:bg-emerald-50"
            >
              <span>Buka Link WA</span>
              <ArrowRight className="h-3 w-3" />
            </button>
          )}
        </div>

        {waSent && (
          <div className="rounded-xl bg-white p-3 border border-emerald-200 text-[11px] text-text-dark space-y-1">
            <p className="font-bold text-emerald-800 flex items-center gap-1">
              <Smartphone className="h-3.5 w-3.5" /> WhatsApp Gateway (+62 812-xxxx-8890)
            </p>
            <p className="italic text-muted">
              &ldquo;Halo Kak! Kopi pilihanmu di Flojava menunggu untuk di-checkout. Gunakan kode <strong>FLOJAVA10</strong> untuk diskon 10% sebelum stok habis!&rdquo;
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

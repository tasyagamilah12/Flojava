'use client';

import React, { useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { StockDemoPanel } from '@/components/demo/StockDemoPanel';
import { GrowthFeaturesPanel } from '@/components/demo/GrowthFeaturesPanel';

import { Role } from '@/types/user';
import {
  Film,
  User,
  Store,
  ShieldCheck,
  ArrowRight,
  ShoppingBag,
  FileText,
  RefreshCw,
  FileCheck,
  CreditCard,
  LayoutDashboard,
  Send,
  SlidersHorizontal,
  AlertTriangle,
  MessageSquareWarning,
} from 'lucide-react';

interface DemoScenario {
  id: number;
  role: Role;
  title: string;
  description: string;
  url: string;
  icon: React.ComponentType<{ className?: string }>;
  tag: string;
}

const BUYER_SCENARIOS: DemoScenario[] = [
  {
    id: 1,
    role: 'buyer',
    title: 'Landing Page & Explore Marketplace',
    description: 'Eksplorasi beranda, impact numbers, dan katalog filter komoditas 4 kolom.',
    url: '/marketplace',
    icon: ShoppingBag,
    tag: 'Catalog & Filter',
  },
  {
    id: 2,
    role: 'buyer',
    title: 'Product Detail (Arabica Gayo)',
    description: 'Tinjau cupping score 86.5, lembar spek teknis, dan skema tiered pricing.',
    url: '/product/arabica-gayo-single-origin',
    icon: FileText,
    tag: 'B2B Spec Sheet',
  },
  {
    id: 3,
    role: 'buyer',
    title: 'Submit RFQ (Formulir Negosiasi)',
    description: 'Kalkulasi live volume 500 kg x Rp 110.000/kg dan checkbox sampel uji.',
    url: '/rfq/new?product=arabica-gayo-single-origin',
    icon: SlidersHorizontal,
    tag: 'Live RFQ Engine',
  },
  {
    id: 4,
    role: 'buyer',
    title: 'View Counter-Offer (RFQ #002)',
    description: 'Pembeli meninjau harga tandingan penjual Rp 118.000/kg (Tolak / Terima).',
    url: '/rfq/rfq-002',
    icon: RefreshCw,
    tag: 'Counter Review',
  },
  {
    id: 5,
    role: 'buyer',
    title: 'Accept & View Digital Contract (RFQ #003)',
    description: 'Surat perjanjian kontrak dagang No. FLJ-2026-003 dengan klausul escrow.',
    url: '/rfq/rfq-003',
    icon: FileCheck,
    tag: 'Legal Contract',
  },
  {
    id: 6,
    role: 'buyer',
    title: 'Simulated Payment & Success Modal',
    description: 'Pilih Virtual Account / QRIS dan tampilkan modal animasi "Transaksi Berhasil".',
    url: '/rfq/rfq-003',
    icon: CreditCard,
    tag: 'Escrow Payment',
  },
];

const SELLER_SCENARIOS: DemoScenario[] = [
  {
    id: 7,
    role: 'seller',
    title: 'Seller Dashboard (Incoming RFQs)',
    description: 'Statistik 3 kartu (Total, Menunggu, Sepakat) dan tabel penawaran masuk.',
    url: '/seller/dashboard',
    icon: LayoutDashboard,
    tag: 'Seller Analytics',
  },
  {
    id: 8,
    role: 'seller',
    title: 'Respond to Pending RFQ (#001)',
    description: 'Koperasi meninjau tawaran Rp 110.000/kg dari Kala Cerita Roastery.',
    url: '/seller/rfq/rfq-001',
    icon: FileText,
    tag: 'RFQ Evaluation',
  },
  {
    id: 9,
    role: 'seller',
    title: 'Send Counter-Offer Decision',
    description: 'Ajukan harga counter Rp 118.000/kg dengan live total perbandingan nilai.',
    url: '/seller/rfq/rfq-001',
    icon: Send,
    tag: 'Counter Engine',
  },
];

const ADMIN_SCENARIOS: DemoScenario[] = [
  {
    id: 10,
    role: 'admin',
    title: 'Admin Dashboard & Analytics',
    description: 'Pantau GMV 7/30 hari, komisi 5%, grafik SVG harian, donat kategori, dan ekspor CSV.',
    url: '/admin/dashboard',
    icon: LayoutDashboard,
    tag: 'GMV & Komisi',
  },
  {
    id: 11,
    role: 'admin',
    title: 'Verifikasi Vendor Koperasi',
    description: 'Tinjau dokumen KTP/NIB/NPWP, setujui atau tolak vendor pending, dan kelola status aktif.',
    url: '/admin/vendors',
    icon: ShieldCheck,
    tag: 'F-09 / F-11',
  },
  {
    id: 12,
    role: 'admin',
    title: 'Resolusi Komplain Pesanan',
    description: 'Selesaikan sengketa pembeli dengan pilihan refund penuh, sebagian, atau penolakan.',
    url: '/admin/complaints',
    icon: AlertTriangle,
    tag: 'F-56 / F-57',
  },
  {
    id: 13,
    role: 'admin',
    title: 'Moderasi Ulasan Produk',
    description: 'Sembunyikan atau tampilkan kembali ulasan pembeli dengan sinkronisasi rating otomatis.',
    url: '/admin/reviews',
    icon: MessageSquareWarning,
    tag: 'F-51 Moderasi',
  },
];

export default function DemoModePage() {
  const router = useRouter();
  const { role, setRole, toggle } = useRoleStore();

  const handleLaunchScenario = useCallback(
    (scenario: DemoScenario) => {
      setRole(scenario.role);
      router.push(scenario.url);
    },
    [setRole, router]
  );

  const isBuyer = role === 'buyer';
  const isAdmin = role === 'admin';
  const nextRoleLabel = role === 'buyer' ? 'Seller' : role === 'seller' ? 'Admin' : 'Buyer';

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      {/* Presentation Header */}
      <div className="rounded-3xl border border-border bg-white p-6 sm:p-10 shadow-xl">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-2">
              <Film className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
              <span>Flojava Presentation Hub</span>
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-primary">
              🎬 FLOJAVA DEMO MODE
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
              GEMASTIK XIX — Competition Presentation Controller. Akses langsung seluruh alur tanpa kendala login atau form berulang.
            </p>
          </div>

          {/* Current Mode Badge */}
          <div className="flex items-center gap-3 rounded-2xl bg-cream/70 border border-border p-3">
            <div className="flex flex-col text-left">
              <span className="text-[10px] uppercase font-bold text-muted tracking-wider">Peran Aktif</span>
              <strong className="text-sm text-primary capitalize flex items-center gap-1.5">
                {isBuyer ? (
                  <User className="h-4 w-4 text-caramel" aria-hidden="true" />
                ) : isAdmin ? (
                  <ShieldCheck className="h-4 w-4 text-espresso" aria-hidden="true" />
                ) : (
                  <Store className="h-4 w-4 text-secondary" aria-hidden="true" />
                )}
                {role}
              </strong>
            </div>

            <button
              type="button"
              onClick={toggle}
              aria-label="Toggle role directly"
              className="rounded-xl bg-primary px-3 py-1.5 text-xs font-bold text-white shadow-sm hover:bg-[#152e22] transition-colors"
            >
              Toggle → {nextRoleLabel}
            </button>
          </div>
        </div>

        {/* Section 1: Buyer Scenarios */}
        <div className="mt-8 space-y-4">
          <div className="flex items-center gap-2">
            <User className="h-4 w-4 text-caramel" aria-hidden="true" />
            <h2 className="font-serif text-xl font-bold text-primary">
              BUYER SCENARIOS (Roastery &amp; Industri Kafe)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {BUYER_SCENARIOS.map((sc) => {
              const _Icon = sc.icon; void _Icon;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleLaunchScenario(sc)}
                  className="group flex flex-col justify-between rounded-2xl border border-border bg-[#FDFBF7] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-caramel hover:bg-white hover:shadow-md active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-white text-xs font-bold font-mono">
                        {sc.id}
                      </span>
                      <span className="rounded bg-caramel/15 px-2 py-0.5 text-[9px] font-bold text-caramel">
                        {sc.tag}
                      </span>
                    </div>

                    <h3 className="font-serif text-base font-bold text-primary group-hover:text-caramel transition-colors">
                      {sc.title}
                    </h3>
                    <p className="mt-1 text-xs text-text-dark/70 leading-relaxed">
                      {sc.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-2.5 text-[11px] font-semibold text-secondary">
                    <span className="font-mono text-muted">{sc.url.split('?')[0]}</span>
                    <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Buka <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 2: Seller Scenarios */}
        <div className="mt-12 space-y-4">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h2 className="font-serif text-xl font-bold text-primary">
              SELLER SCENARIOS (Koperasi &amp; Kelompok Tani)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {SELLER_SCENARIOS.map((sc) => {
              const _Icon = sc.icon; void _Icon;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleLaunchScenario(sc)}
                  className="group flex flex-col justify-between rounded-2xl border border-secondary/20 bg-cream/40 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-secondary hover:bg-white hover:shadow-md active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-secondary text-white text-xs font-bold font-mono">
                        {sc.id}
                      </span>
                      <span className="rounded bg-secondary/15 px-2 py-0.5 text-[9px] font-bold text-secondary">
                        {sc.tag}
                      </span>
                    </div>

                    <h3 className="font-serif text-base font-bold text-primary group-hover:text-secondary transition-colors">
                      {sc.title}
                    </h3>
                    <p className="mt-1 text-xs text-text-dark/70 leading-relaxed">
                      {sc.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-2.5 text-[11px] font-semibold text-secondary">
                    <span className="font-mono text-muted">{sc.url}</span>
                    <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Buka <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 3: Admin Scenarios */}
        <div className="mt-12 space-y-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-espresso" aria-hidden="true" />
            <h2 className="font-serif text-xl font-bold text-primary">
              ADMIN SCENARIOS (Tata Kelola &amp; Moderasi Platform)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {ADMIN_SCENARIOS.map((sc) => {
              const _Icon = sc.icon; void _Icon;
              return (
                <button
                  key={sc.id}
                  type="button"
                  onClick={() => handleLaunchScenario(sc)}
                  className="group flex flex-col justify-between rounded-2xl border border-espresso/20 bg-cream/30 p-4 text-left transition-all hover:-translate-y-0.5 hover:border-espresso hover:bg-white hover:shadow-md active:scale-[0.98]"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-espresso text-white text-xs font-bold font-mono">
                        {sc.id}
                      </span>
                      <span className="rounded bg-espresso/10 px-2 py-0.5 text-[9px] font-bold text-espresso">
                        {sc.tag}
                      </span>
                    </div>

                    <h3 className="font-serif text-base font-bold text-primary group-hover:text-caramel transition-colors">
                      {sc.title}
                    </h3>
                    <p className="mt-1 text-xs text-text-dark/70 leading-relaxed">
                      {sc.description}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-border/60 pt-2.5 text-[11px] font-semibold text-espresso">
                    <span className="font-mono text-muted">{sc.url}</span>
                    <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Buka <ArrowRight className="h-3 w-3" />
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section 4: Phase 5C Reserved Stock Simulator */}
        <StockDemoPanel />
        <GrowthFeaturesPanel/>
      </div>
    </div>
  );
}

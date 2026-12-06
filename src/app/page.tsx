'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useRoleStore } from '@/stores/useRoleStore';
import { useProductStore } from '@/stores/useProductStore';
import { ProductCard } from '@/components/marketplace/ProductCard';
import {
  ArrowRight,
  ChevronDown,
  Sparkles,
  ShieldCheck,
  HandCoins,
  TrendingDown,
  Search,
  FileCheck2,
  Lock,
  Coffee,
  Flame,
  Leaf,
  Droplets,
  Store,
} from 'lucide-react';


export default function HomePage() {
  const router = useRouter();
  const setRole = useRoleStore((s) => s.setRole);
  const products = useProductStore((s) => s.products);

  // 3 Featured products
  const featuredProducts = products
    .filter((p) => p.badges.includes('featured') || (p.rating && p.rating.score >= 4.8))
    .slice(0, 3);

  const handleSellerCTA = useCallback(() => {
    setRole('seller');
    router.push('/seller/dashboard');
  }, [setRole, router]);

  return (
    <div className="relative w-full overflow-hidden bg-bg">
      {/* ========================================================= */}
      {/* SECTION 1: HERO (FULL VIEWPORT HEIGHT)                    */}
      {/* ========================================================= */}
      <section className="relative flex min-h-[calc(100vh-4rem)] w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B3B2B] via-[#0F2218] to-[#0A1A10] px-4 py-16 text-center sm:px-6 lg:px-8">
        {/* Subtle SVG Noise Texture Overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.035]"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
          }}
          aria-hidden="true"
        />

        {/* Floating Badge (Top Right) */}
        <div className="absolute top-6 right-6 z-10">
          <div className="inline-flex items-center gap-1.5 rounded-full border border-caramel/30 bg-caramel/15 px-3.5 py-1 text-xs font-semibold text-caramel backdrop-blur-md shadow-md animate-pulse">
            <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
            <span>GEMASTIK XIX 2026 🏆</span>
          </div>
        </div>

        {/* Center Hero Content */}
        <div className="relative z-10 mx-auto flex max-w-4xl flex-col items-center">
          {/* Flojava Wordmark */}
          <h1 className="font-serif text-5xl font-bold tracking-tight text-white sm:text-7xl lg:text-[76px] drop-shadow-md">
            Flojava
          </h1>

          {/* Tagline */}
          <p className="mt-3 font-sans text-lg sm:text-xl font-bold tracking-wide text-[#C67B3A]">
            Marketplace Komoditas Specialty Indonesia
          </p>

          {/* Sub-tagline */}
          <p className="mt-4 max-w-[480px] font-sans text-sm sm:text-base leading-relaxed text-white/70">
            Menghubungkan koperasi petani lokal dengan industri kafe, roastery, dan pabrik pengolahan secara langsung.
          </p>

          {/* CTA Buttons Row */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/marketplace"
              className="inline-flex items-center gap-2 rounded-full bg-[#C67B3A] px-8 py-3.5 text-sm font-bold text-white shadow-xl transition-all duration-200 hover:bg-[#b56e30] hover:scale-105 active:scale-95"
            >
              <span>Jelajahi Marketplace</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>

            <button
              type="button"
              onClick={handleSellerCTA}
              className="inline-flex items-center gap-2 rounded-full border border-white/60 px-8 py-3.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-white/10 hover:border-white active:scale-95 backdrop-blur-xs"
            >
              <Store className="h-4 w-4 text-caramel" aria-hidden="true" />
              <span>Saya Penjual</span>
            </button>
          </div>
        </div>

        {/* Animated Scroll Indicator (Bottom Center) */}
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center text-white/40">
          <span className="text-[10px] font-mono uppercase tracking-widest mb-1">Scroll</span>
          <ChevronDown className="h-5 w-5 animate-bounce text-caramel" aria-hidden="true" />
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 2: IMPACT NUMBERS                                 */}
      {/* ========================================================= */}
      <section className="border-b border-border bg-white py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 text-center divide-y md:divide-y-0 md:divide-x divide-border">
            {/* Stat 1 */}
            <div className="flex flex-col items-center px-4 py-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-primary mb-3">
                <ShieldCheck className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-3xl font-bold text-primary">
                8+ Komoditas Premium
              </h3>
              <p className="mt-1 text-xs text-text-dark/70 max-w-xs leading-relaxed">
                Kopi arabika, robusta, kakao, dan rempah Nusantara terverifikasi cupping score dan uji laboratorium.
              </p>
            </div>

            {/* Stat 2 */}
            <div className="flex flex-col items-center px-4 py-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-secondary mb-3">
                <HandCoins className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-3xl font-bold text-primary">
                B2B Negotiation
              </h3>
              <p className="mt-1 text-xs text-text-dark/70 max-w-xs leading-relaxed">
                Sistem RFQ digital untuk kuantitas volume grosir (30 kg – 10 Ton) dengan riwayat counter-offer transparan.
              </p>
            </div>

            {/* Stat 3 */}
            <div className="flex flex-col items-center px-4 py-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-caramel mb-3">
                <TrendingDown className="h-6 w-6" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-3xl font-bold text-primary">
                Harga Langsung Petani
              </h3>
              <p className="mt-1 text-xs text-text-dark/70 max-w-xs leading-relaxed">
                Tanpa perantara rantai tengkulak tradisional. Dana aman dilindungi rekening bersama (Escrow).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 3: HOW IT WORKS (3 STEPS)                         */}
      {/* ========================================================= */}
      <section className="py-20 bg-[#FDFBF7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <span className="text-xs font-bold uppercase tracking-widest text-caramel block mb-1">
              Alur Perdagangan
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary">
              Cara Kerja Perdagangan di Flojava
            </h2>
            <p className="mt-2 text-sm text-text-dark/70">
              Proses negosiasi terstandarisasi untuk kenyamanan pembeli roastery dan kepastian harga bagi koperasi tani.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 relative">
            {/* Step 1 */}
            <div className="relative rounded-3xl border border-border bg-white p-8 shadow-sm flex flex-col items-start transition-all hover:shadow-md">
              <div className="flex items-center justify-between w-full mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-primary font-serif font-bold text-xl">
                  1
                </div>
                <Search className="h-6 w-6 text-muted" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-primary">
                Jelajahi Katalog
              </h3>
              <p className="mt-2 text-xs text-text-dark/70 leading-relaxed">
                Temukan ribuan komoditas terverifikasi dari Aceh hingga Flores, lengkap dengan profil cupping score, kadar air, dan kapasitas panen bulanan.
              </p>
            </div>

            {/* Step 2 */}
            <div className="relative rounded-3xl border border-caramel/40 bg-white p-8 shadow-sm flex flex-col items-start transition-all hover:shadow-md">
              <div className="flex items-center justify-between w-full mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-caramel/15 text-caramel font-serif font-bold text-xl">
                  2
                </div>
                <FileCheck2 className="h-6 w-6 text-caramel" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-primary">
                Ajukan Negosiasi (RFQ)
              </h3>
              <p className="mt-2 text-xs text-text-dark/70 leading-relaxed">
                Buat RFQ dan negosiasikan harga langsung dengan koperasi petani. Minta sampel 1 kg atau ajukan kuantitas volume besar dengan harga tandingan.
              </p>
            </div>

            {/* Step 3 */}
            <div className="relative rounded-3xl border border-border bg-white p-8 shadow-sm flex flex-col items-start transition-all hover:shadow-md">
              <div className="flex items-center justify-between w-full mb-6">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cream text-secondary font-serif font-bold text-xl">
                  3
                </div>
                <Lock className="h-6 w-6 text-secondary" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-xl font-bold text-primary">
                Transaksi Aman (Escrow)
              </h3>
              <p className="mt-2 text-xs text-text-dark/70 leading-relaxed">
                Setelah sepakat, kontrak dagang resmi diterbitkan secara digital. Dana ditahan di escrow hingga komoditas tiba dan lolos inspeksi kualitas Anda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 4: FEATURED PRODUCTS (3 CARDS)                    */}
      {/* ========================================================= */}
      <section className="py-20 bg-white border-y border-border">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-12">
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-caramel block mb-1">
                Koleksi Pilihan
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary">
                Komoditas Pilihan Bulan Ini
              </h2>
              <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
                Biji kopi spesialti dengan cupping score tertinggi dan ketersediaan stok siap kirim.
              </p>
            </div>

            <Link
              href="/marketplace"
              className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-primary hover:text-caramel transition-colors"
            >
              <span>Lihat Semua Katalog ({products.length} Produk)</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 5: CATEGORY QUICK-NAV (4 CATEGORIES)              */}
      {/* ========================================================= */}
      <section className="py-20 bg-[#FDFBF7]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-widest text-caramel block mb-1">
              Kategori Hasil Bumi
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-primary">
              Jelajahi Berdasarkan Komoditas
            </h2>
            <p className="mt-2 text-xs sm:text-sm text-text-dark/70">
              Pilih rumpun komoditas untuk menyortir penawaran volume panen dari berbagai kepulauan Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {/* Category 1: Kopi & Cokelat */}
            <Link
              href="/marketplace?category=coffee"
              className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-caramel hover:shadow-xl"
            >
              <div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cream text-primary transition-transform group-hover:scale-110 mb-4">
                  <Coffee className="h-7 w-7 text-secondary" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-primary group-hover:text-caramel transition-colors">
                  Kopi &amp; Cokelat
                </h3>
                <p className="mt-1 text-xs text-text-dark/70">
                  Arabika, Robusta, Liberika &amp; Biji Kakao Fermentasi.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>8 Produk Siap Kirim</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>

            {/* Category 2: Rempah Dapur */}
            <Link
              href="/marketplace?category=spices"
              className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-caramel hover:shadow-xl"
            >
              <div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-800 transition-transform group-hover:scale-110 mb-4">
                  <Flame className="h-7 w-7 text-amber-700" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-primary group-hover:text-caramel transition-colors">
                  Rempah Dapur
                </h3>
                <p className="mt-1 text-xs text-text-dark/70">
                  Cengkeh Maluku, Pala Banda, Kayu Manis Kerinci, &amp; Lada Hitam.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>4 Komoditas Pilihan</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>

            {/* Category 3: Herbal & Jamu */}
            <Link
              href="/marketplace?category=herbal"
              className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-caramel hover:shadow-xl"
            >
              <div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800 transition-transform group-hover:scale-110 mb-4">
                  <Leaf className="h-7 w-7 text-emerald-700" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-primary group-hover:text-caramel transition-colors">
                  Herbal &amp; Jamu
                </h3>
                <p className="mt-1 text-xs text-text-dark/70">
                  Temulawak, Jahe Merah, Kunyit Organik, &amp; Moringa Leaf.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>3 Komoditas Organik</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>

            {/* Category 4: Minyak Atsiri */}
            <Link
              href="/marketplace?category=essential-oil"
              className="group flex flex-col justify-between rounded-3xl border border-border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-caramel hover:shadow-xl"
            >
              <div>
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-sky-50 text-sky-800 transition-transform group-hover:scale-110 mb-4">
                  <Droplets className="h-7 w-7 text-sky-700" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-xl font-bold text-primary group-hover:text-caramel transition-colors">
                  Minyak Atsiri
                </h3>
                <p className="mt-1 text-xs text-text-dark/70">
                  Minyak Nilam Aceh (Patchouli), Serai Wangi, &amp; Kayu Putih Alami.
                </p>
              </div>
              <div className="mt-6 flex items-center justify-between text-xs font-semibold text-secondary">
                <span>2 Ekstrak Murni</span>
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden="true" />
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* ========================================================= */}
      {/* SECTION 6: SELLER CTA BANNER                              */}
      {/* ========================================================= */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#8C6239] to-[#6B4A2A] p-8 sm:p-14 text-white shadow-2xl">
          {/* Subtle decorative grain background */}
          <div
            className="pointer-events-none absolute inset-0 opacity-10"
            style={{
              backgroundImage: `radial-gradient(circle, #ffffff 1px, transparent 1px)`,
              backgroundSize: '24px 24px',
            }}
            aria-hidden="true"
          />

          <div className="relative z-10 flex flex-col lg:flex-row items-center justify-between gap-8 text-center lg:text-left">
            <div className="max-w-xl">
              <span className="rounded-full bg-white/20 px-3.5 py-1 text-xs font-semibold tracking-wide backdrop-blur-xs">
                Kemitraan Koperasi &amp; Petani
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold mt-3 leading-tight">
                Petani atau Supplier? Jual langsung ke pembeli besar.
              </h2>
              <p className="mt-2 text-xs sm:text-sm text-white/80 leading-relaxed">
                Dapatkan kepastian harga borongan, akses langsung ke jaringan roastery nasional, serta proteksi pembayaran aman tanpa risiko gagal bayar.
              </p>
            </div>

            <button
              type="button"
              onClick={handleSellerCTA}
              className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-3.5 text-sm font-bold text-[#8C6239] shadow-xl transition-all duration-200 hover:bg-cream hover:scale-105 active:scale-95"
            >
              <span>Daftar Sebagai Penjual</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

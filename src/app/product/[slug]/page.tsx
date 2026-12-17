'use client';

import React, { useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useParams, useRouter } from 'next/navigation';
import { useProductStore } from '@/stores/useProductStore';
import { useRoleStore } from '@/stores/useRoleStore';
import { useCartStore } from '@/stores/useCartStore';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { ProductSpec } from '@/components/product/ProductSpec';
import { TieredPricing } from '@/components/product/TieredPricing';
import { RFQTrigger } from '@/components/product/RFQTrigger';
import { RetailVariantSelector } from '@/components/product/RetailVariantSelector';
import { ReviewList } from '@/components/product/ReviewList';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { formatPrice, formatWeight, calcDiscountPercent } from '@/utils/formatters';
import { PackagingVariant } from '@/types/product';
import {
  ChevronRight,
  CheckCircle2,
  MapPin,
  Sparkles,
  ArrowLeft,
  Coffee,
  ShoppingBag,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params?.slug as string;
  const getBySlug = useProductStore((s) => s.getBySlug);
  const allProducts = useProductStore((s) => s.products);

  const product = getBySlug(slug);
  const currentUser = useRoleStore((s) => s.currentUser);
  const addItemToCart = useCartStore((s) => s.addItem);
  const cartItems = useCartStore((s) => s.items);

  const eligibleOrderId = currentUser?.role === 'buyer' ? 'FLJ-2026-001' : null;

  const [imageError, setImageError] = useState(false);
  const [cartItem, setCartItem] = useState<{ variant: PackagingVariant; qty: number } | null>(null);

  const handleVariantSelect = useCallback(
    (variant: PackagingVariant, qty: number) => {
      if (!product) return;
      if (!currentUser) {
        router.push(`/login?redirect=/product/${slug}`);
        return;
      }
      addItemToCart(product.id, variant.id, qty);
      setCartItem({ variant, qty });
    },
    [product, currentUser, router, slug, addItemToCart]
  );

  const handleProceedToCheckout = useCallback(() => {
    if (!currentUser || currentUser.role !== 'buyer') {
      router.push('/login?redirect=/checkout&requiredRole=buyer');
      return;
    }
    router.push('/checkout');
  }, [currentUser, router]);

  const isB2C = product?.listingType === 'b2c-retail';

  if (!product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-cream text-secondary">
          <Coffee className="h-8 w-8" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary">
          Komoditas Tidak Ditemukan
        </h1>
        <p className="mt-2 text-sm text-text-dark/70">
          Produk dengan tautan &quot;{slug}&quot; mungkin telah habis atau diubah oleh koperasi pengelola.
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

  // Similar products (excluding current, pick 3)
  const similarProducts = allProducts
    .filter((p) => p.id !== product.id)
    .slice(0, 3);

  const discountPercent = product.originalPrice
    ? calcDiscountPercent(product.originalPrice, product.price)
    : 0;

  const originTag = `${product.origin.region}, ${product.origin.province} · ${product.spec.variety || product.category}`.toUpperCase();
  const totalCartUnits = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* 1. Breadcrumb Nav */}
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-primary transition-colors">
          Beranda
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <Link href="/marketplace" className="hover:text-primary transition-colors">
          Marketplace
        </Link>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <span className="capitalize">{product.category}</span>
        <ChevronRight className="h-3.5 w-3.5 text-border" aria-hidden="true" />
        <span className="font-medium text-text-dark truncate max-w-[200px] sm:max-w-md">
          {product.shortName}
        </span>
      </nav>

      {/* 2. Above-the-Fold 2-Column Hero Section */}
      <section className="grid grid-cols-1 gap-10 lg:grid-cols-12 items-start mb-16">
        {/* Left Column: Image Presentation (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl border border-border bg-cream shadow-md">
            {!imageError ? (
              <Image
                src={product.thumbnail}
                alt={product.name}
                fill
                priority
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
                onError={() => setImageError(true)}
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B3B2B] to-[#8C6239] p-6 text-center text-[#FDFBF7]">
                <Coffee className="h-16 w-16 text-[#E6DFD3] opacity-80 mb-3" aria-hidden="true" />
                <span className="font-serif text-2xl font-bold">{product.name}</span>
                <span className="text-xs text-cream/80 mt-1">{product.origin.region}</span>
              </div>
            )}

            {/* Badge Overlay (Top Left) */}
            <div className="absolute top-4 left-4 z-10 flex flex-wrap gap-2">
              {product.badges.map((badge) => (
                <Badge key={badge} productBadge={badge} size="sm" />
              ))}
              {discountPercent > 0 && (
                <Badge variant="sale" size="sm">
                  Diskon {discountPercent}%
                </Badge>
              )}
            </div>

            {/* Stock Indicator Pill (Bottom Left) */}
            <div className="absolute bottom-4 left-4 z-10 flex items-center gap-2 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-text-dark shadow-md backdrop-blur-md">
              <span
                className={cn(
                  'h-2.5 w-2.5 rounded-full',
                  product.stock === 'in-stock'
                    ? 'bg-emerald-500'
                    : product.stock === 'low-stock'
                      ? 'bg-amber-500 animate-ping'
                      : product.stock === 'pre-order'
                        ? 'bg-sky-500'
                        : 'bg-rose-500'
                )}
                aria-hidden="true"
              />
              <span>
                {product.stock === 'in-stock'
                  ? `Stok Tersedia (${formatWeight(product.stockKg)})`
                  : product.stock === 'low-stock'
                    ? `Stok Menipis (${formatWeight(product.stockKg)})`
                    : product.stock === 'pre-order'
                      ? `Pre-Order Panen (${formatWeight(product.stockKg)})`
                      : 'Stok Kosong'}
              </span>
            </div>
          </div>

          {/* Guarantee Badges */}
          <div className="grid grid-cols-3 gap-2 text-center text-[11px] font-medium text-text-dark/80">
            <div className="rounded-xl border border-border bg-white p-2.5">
              <span className="text-caramel font-bold block">100% Organik</span>
              <span>Teruji Lab Mutu</span>
            </div>
            <div className="rounded-xl border border-border bg-white p-2.5">
              <span className="text-primary font-bold block">Direct Trade</span>
              <span>Dari Koperasi Petani</span>
            </div>
            <div className="rounded-xl border border-border bg-white p-2.5">
              <span className="text-secondary font-bold block">Escrow Aman</span>
              <span>Proteksi Pembayaran</span>
            </div>
          </div>
        </div>

        {/* Right Column: Commercial Info & RFQ Triggers (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Origin Tag */}
          <div className="flex items-center gap-1.5 text-xs font-bold tracking-wider text-caramel">
            <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{originTag}</span>
          </div>

          {/* Title */}
          <h1 className="font-serif text-3xl font-bold tracking-tight text-primary sm:text-4xl leading-tight">
            {product.name}
          </h1>

          {/* Supplier Info & Verification */}
          <div className="flex flex-wrap items-center gap-3 text-xs">
            <div className="flex items-center gap-1.5 font-medium text-text-dark">
              <span>Pemasok:</span>
              <strong className="text-primary font-semibold">
                Koperasi Petani {product.origin.region.split(',')[0]}
              </strong>
            </div>

            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 border border-emerald-200">
              <CheckCircle2 className="h-3 w-3 text-emerald-600" aria-hidden="true" />
              <span>Verified Supplier</span>
            </span>

            <span className="text-border">|</span>

            <StarRating score={product.rating?.score} reviewCount={product.rating?.count} size="md" />
          </div>

          {/* Price Overview Highlight */}
          {isB2C ? (
            <div className="rounded-2xl border border-border bg-cream/30 p-4">
              <div className="text-xs text-muted">Harga mulai dari:</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-serif text-3xl font-bold text-primary">
                  {product.variants?.length
                    ? formatPrice(Math.min(...product.variants.map((v) => v.price)))
                    : formatPrice(product.price)}
                </span>
                <span className="text-sm text-muted">/ kemasan</span>
              </div>
              <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-700 font-medium">
                <ShoppingBag className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Retail — tanpa minimum order grosir</span>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-border bg-cream/30 p-4">
              <div className="text-xs text-muted">Mulai dari harga minimum order:</div>
              <div className="flex items-baseline gap-2 mt-1">
                <span className="font-serif text-3xl font-bold text-primary">
                  {formatPrice(product.price)}
                </span>
                <span className="text-sm text-muted">/ kg</span>

                {product.originalPrice && (
                  <span className="text-sm text-muted line-through ml-2">
                    {formatPrice(product.originalPrice)}/kg
                  </span>
                )}
              </div>
              <div className="mt-1 text-xs text-text-dark/70">
                Minimal pemesanan: <strong>{formatWeight(product.minOrderKg)}</strong> · Kapasitas siap kirim:{' '}
                <strong>{formatWeight(product.stockKg)}</strong>
              </div>
            </div>
          )}

          {/* Tiered Pricing Table (B2B only) */}
          {!isB2C && <TieredPricing tieredPricing={product.tieredPricing} />}

          {/* B2C: Variant Selector */}
          {isB2C && product.variants && product.variants.length > 0 && (
            <RetailVariantSelector
              productId={product.id}
              variants={product.variants}
              onSelect={handleVariantSelect}
            />
          )}

          {/* Cart confirmation banner & Checkout button (B2C) */}
          {isB2C && (cartItem || totalCartUnits > 0) && (
            <div
              className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 animate-in fade-in slide-in-from-bottom-1"
              role="status"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" aria-hidden="true" />
                <span>
                  {cartItem ? (
                    <>
                      <strong>{cartItem.qty}&times;</strong> kemasan {cartItem.variant.size}
                      {cartItem.variant.unit} masuk ke keranjang.
                    </>
                  ) : (
                    <>Ada <strong>{totalCartUnits}</strong> item di keranjang Anda.</>
                  )}
                </span>
              </div>

              <button
                type="button"
                onClick={handleProceedToCheckout}
                className="rounded-xl bg-primary px-4 py-2 text-xs font-bold text-white shadow-sm hover:bg-[#152e22] transition-colors"
              >
                Lanjut ke Checkout &rarr;
              </button>
            </div>
          )}

          {/* RFQ Action Buttons (B2B only) */}
          {!isB2C && (
            <RFQTrigger
              productSlug={product.slug}
              productName={product.name}
              isOutOfStock={product.stock === 'out-of-stock'}
            />
          )}
        </div>
      </section>

      {/* 3. Below-the-Fold Technical Spec & Full Narrative */}
      <section className="space-y-12 border-t border-border pt-12">
        <ProductSpec spec={product.spec} stockKg={product.stockKg} />

        {product.spec.flavorNotes && product.spec.flavorNotes.length > 0 && (
          <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Sparkles className="h-4 w-4 text-caramel" aria-hidden="true" />
              <h3 className="font-serif text-xl font-bold text-primary">
                Profil Cita Rasa &amp; Sensori (Cupping Notes)
              </h3>
            </div>
            <p className="text-xs text-text-dark/70 mb-4">
              Karakter rasa dominan yang terdeteksi dalam kalibrasi cupping standar SCA (Specialty Coffee Association).
            </p>
            <div className="flex flex-wrap gap-2">
              {product.spec.flavorNotes.map((note) => (
                <span
                  key={note}
                  className="rounded-xl border border-secondary/20 bg-cream/70 px-3.5 py-1.5 text-xs font-semibold text-secondary shadow-xs hover:border-caramel hover:text-caramel transition-colors"
                >
                  {note}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="rounded-2xl border border-border bg-white p-6 shadow-sm">
          <h3 className="font-serif text-xl font-bold text-primary mb-3">
            Narasi Asal &amp; Pengolahan Kebun
          </h3>
          <p className="text-sm leading-relaxed text-text-dark/80 whitespace-pre-line">
            {product.description ||
              'Kopi ini dibudidayakan oleh jaringan petani mitra di wilayah dataran tinggi dengan iklim mikro optimal. Seluruh proses penanganan pascapanen dikontrol ketat untuk mempertahankan konsistensi mutu kadar air, defect minimum, dan profil rasa unik khas terroir Nusantara.'}
          </p>
        </div>

        <ReviewList
          productId={product.id}
          productName={product.name}
          eligibleOrderId={eligibleOrderId}
        />

        {similarProducts.length > 0 && (
          <div className="pt-4">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="font-serif text-2xl font-bold text-primary">
                  Komoditas Pilihan Terkait
                </h3>
                <p className="text-xs text-text-dark/70">
                  Rekomendasi kopi dan hasil bumi dengan profil sensori serupa.
                </p>
              </div>
              <Link
                href="/marketplace"
                className="text-xs font-semibold text-secondary hover:text-caramel underline underline-offset-4"
              >
                Lihat Semua Komoditas &rarr;
              </Link>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {similarProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

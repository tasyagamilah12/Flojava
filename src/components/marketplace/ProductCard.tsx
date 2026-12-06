'use client';

import React, { useState, useCallback } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Product } from '@/types/product';
import { Badge } from '@/components/ui/Badge';
import { StarRating } from '@/components/ui/StarRating';
import { formatPrice, formatWeight, calcDiscountPercent } from '@/utils/formatters';
import { useRoleStore } from '@/stores/useRoleStore';
import { Heart, ArrowUpRight, Scale, PackageX } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ProductCardProps {
  product: Product;
  className?: string;
}

export function ProductCard({ product, className }: ProductCardProps) {
  const router = useRouter();
  const role = useRoleStore((s) => s.role);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [imageError, setImageError] = useState(false);

  const isSeller = role === 'seller';
  const isOutOfStock = product.stock === 'out-of-stock';

  const isB2C = product.listingType === 'b2c-retail';

  // Find lowest displayed price
  const lowestPrice = isB2C && product.variants?.length
    ? Math.min(...product.variants.map((v) => v.price))
    : product.tieredPricing?.length
    ? Math.min(...product.tieredPricing.map((t) => t.pricePerKg))
    : product.price;

  const discountPercent = product.originalPrice
    ? calcDiscountPercent(product.originalPrice, product.price)
    : 0;

  // Toggle wishlist optimistic state
  const handleWishlistToggle = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      e.preventDefault();
      setIsWishlisted((prev) => !prev);
    },
    []
  );

  // Navigate to product/RFQ depending on role & listing type
  const handleRFQClick = useCallback(
    (e: React.MouseEvent) => {
      e.stopPropagation();
      if (isSeller || isB2C) {
        router.push(`/product/${product.slug}`);
      } else {
        router.push(`/rfq/new?product=${product.slug}`);
      }
    },
    [isSeller, isB2C, product.slug, router]
  );

  // Navigate to product detail
  const handleCardClick = useCallback(() => {
    router.push(`/product/${product.slug}`);
  }, [product.slug, router]);

  const originText = `${product.origin.province} · ${product.category}`.toUpperCase();

  return (
    <article
      onClick={handleCardClick}
      className={cn(
        'group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-border bg-white transition-all duration-300',
        !isOutOfStock && 'hover:-translate-y-1 hover:border-caramel/60 hover:shadow-xl cursor-pointer',
        isOutOfStock && 'opacity-85 cursor-pointer',
        className
      )}
      aria-label={`Produk: ${product.name}`}
    >
      {/* Top Media Container */}
      <div className="relative aspect-[4/3] w-full overflow-hidden bg-cream">
        {!imageError ? (
          <Image
            src={product.thumbnail}
            alt={product.name}
            fill
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            onError={() => setImageError(true)}
            priority={false}
          />
        ) : (
          /* Inline SVG Fallback */
          <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#1B3B2B] to-[#8C6239] p-4 text-center text-[#FDFBF7]">
            <svg
              width="48"
              height="48"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#E6DFD3"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="opacity-75 mb-2"
              aria-hidden="true"
            >
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8 0-1.85.63-3.55 1.69-4.9 1.15 2.83 3.93 4.9 7.31 4.9 3.38 0 6.16-2.07 7.31-4.9 1.06 1.35 1.69 3.05 1.69 4.9 0 4.41-3.59 8-8 8z" />
            </svg>
            <span className="font-serif text-sm font-semibold">{product.shortName}</span>
          </div>
        )}

        {/* Badge Group (Top Left) */}
        <div className="absolute top-2.5 left-2.5 z-10 flex flex-wrap gap-1.5 max-w-[70%]">
          {product.badges.map((badge) => (
            <Badge key={badge} productBadge={badge} size="xs" />
          ))}

          {discountPercent > 0 && (
            <Badge variant="sale" size="xs">
              Hemat {discountPercent}%
            </Badge>
          )}

          {product.stock === 'low-stock' && (
            <Badge variant="warning" size="xs" dot="pulse">
              Sisa {formatWeight(product.stockKg)}
            </Badge>
          )}
        </div>

        {/* Wishlist Button (Top Right) */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? 'Hapus dari daftar pantau' : 'Simpan ke daftar pantau'}
          className={cn(
            'absolute top-2.5 right-2.5 z-10 flex h-8 w-8 items-center justify-center rounded-full backdrop-blur-md transition-all duration-200',
            isWishlisted
              ? 'bg-rose-50 text-rose-600 shadow-sm'
              : 'bg-white/80 text-text-dark/70 hover:bg-white hover:text-rose-600'
          )}
        >
          <Heart
            className={cn('h-4 w-4 transition-colors', isWishlisted && 'fill-rose-600 text-rose-600')}
            aria-hidden="true"
          />
        </button>

        {/* Out-of-Stock Overlay */}
        {isOutOfStock && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/60 backdrop-blur-[2px] text-white">
            <PackageX className="h-8 w-8 text-amber-300 mb-1" aria-hidden="true" />
            <span className="font-serif text-lg font-bold tracking-wide">Stok Habis</span>
            <span className="text-[11px] text-zinc-300">Menunggu panen berikutnya</span>
          </div>
        )}
      </div>

      {/* Card Details Body */}
      <div className="flex flex-1 flex-col p-4">
        {/* Origin & Commodity Tag */}
        <div className="flex items-center justify-between text-[11px] font-semibold tracking-wider text-caramel">
          <span>{originText}</span>
          <span className="text-muted font-normal text-[10px]">{product.origin.region}</span>
        </div>

        {/* Product Title */}
        <h3 className="mt-1 font-serif text-lg font-bold leading-snug text-primary line-clamp-2 group-hover:text-caramel transition-colors">
          {product.name}
        </h3>

        {/* Short Description (if exists) */}
        {product.shortDescription && (
          <p className="mt-1.5 text-xs text-text-dark/70 line-clamp-2 leading-relaxed">
            {product.shortDescription}
          </p>
        )}

        {/* Rating & Volume Availability */}
        <div className="mt-3 flex items-center justify-between border-t border-border/70 pt-2.5 text-xs">
          <StarRating score={product.rating?.score} reviewCount={product.rating?.count} size="xs" />

          <div className="flex items-center gap-1 text-[11px] text-muted">
            <Scale className="h-3 w-3" aria-hidden="true" />
            <span>Min. {formatWeight(product.minOrderKg)}</span>
          </div>
        </div>

        {/* Price & Action Button Area */}
        <div className="mt-4 flex items-end justify-between gap-2 border-t border-border pt-3">
          <div>
            <span className="text-[11px] text-muted block leading-none">
              {isB2C ? 'Mulai dari' : 'Mulai dari'}
            </span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="font-serif text-lg font-bold text-primary">
                {formatPrice(lowestPrice)}
              </span>
              {!isB2C && <span className="text-[11px] text-muted font-normal">/kg</span>}
              {isB2C && <span className="text-[11px] text-muted font-normal">/kemasan</span>}
            </div>

            {product.originalPrice && (
              <span className="text-[10px] text-muted line-through block">
                {formatPrice(product.originalPrice)}/kg
              </span>
            )}
          </div>

          {/* Action Trigger */}
          <button
            type="button"
            onClick={handleRFQClick}
            disabled={isOutOfStock && !isSeller}
            aria-label={isSeller ? `Lihat detail ${product.name}` : isB2C ? `Beli ${product.name}` : `Ajukan RFQ untuk ${product.name}`}
            className={cn(
              'inline-flex items-center gap-1 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition-all',
              isSeller
                ? 'border border-border bg-white text-secondary hover:border-caramel hover:text-primary'
                : isOutOfStock
                ? 'bg-zinc-200 text-zinc-400 cursor-not-allowed shadow-none'
                : 'bg-primary text-white hover:bg-[#152e22] hover:shadow active:scale-[0.98]'
            )}
          >
            <span>{isSeller ? 'Lihat Detail' : isB2C ? 'Beli Sekarang' : 'Ajukan RFQ'}</span>
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </article>
  );
}

export function ProductCardSkeleton() {
  return (
    <div className="flex flex-col overflow-hidden rounded-2xl border border-border bg-white animate-pulse">
      <div className="aspect-[4/3] w-full bg-cream/70" />
      <div className="p-4 space-y-3">
        <div className="h-3 w-2/5 rounded bg-cream" />
        <div className="h-5 w-4/5 rounded bg-cream" />
        <div className="h-3 w-full rounded bg-cream" />
        <div className="h-3 w-3/4 rounded bg-cream" />
        <div className="pt-2 flex justify-between">
          <div className="h-4 w-1/3 rounded bg-cream" />
          <div className="h-7 w-24 rounded-lg bg-cream" />
        </div>
      </div>
    </div>
  );
}

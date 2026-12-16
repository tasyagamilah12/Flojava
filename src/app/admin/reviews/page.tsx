'use client';

import React, { useState, useMemo, useCallback } from 'react';
import Link from 'next/link';
import { AdminGuard } from '@/components/layout/AdminGuard';
import { useReviewStore } from '@/stores/useReviewStore';
import { useProductStore } from '@/stores/useProductStore';
import { useToastStore } from '@/stores/useToastStore';
import { StarRating } from '@/components/ui/StarRating';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import {
  MessageSquareWarning,
  Eye,
  EyeOff,
  ExternalLink,
} from 'lucide-react';

type ReviewFilter = 'all' | 'hidden';

function AdminReviewsContent() {
  const reviews = useReviewStore((s) => s.reviews);
  const hideReview = useReviewStore((s) => s.hideReview);
  const showReview = useReviewStore((s) => s.showReview);
  const products = useProductStore((s) => s.products);
  const showToast = useToastStore((s) => s.showToast);

  const [filter, setFilter] = useState<ReviewFilter>('all');

  const hiddenCount = useMemo(
    () => reviews.filter((r) => r.status === 'hidden').length,
    [reviews]
  );

  const displayedReviews = useMemo(() => {
    const list =
      filter === 'hidden'
        ? reviews.filter((r) => r.status === 'hidden')
        : reviews;
    return [...list].sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  }, [reviews, filter]);

  const handleToggleVisibility = useCallback(
    (reviewId: string, currentStatus: 'published' | 'hidden') => {
      if (currentStatus === 'published') {
        hideReview(reviewId);
        showToast('Ulasan disembunyikan dan rating produk diperbarui.', 'warning');
      } else {
        showReview(reviewId);
        showToast('Ulasan ditampilkan kembali dan rating produk diperbarui.', 'success');
      }
    },
    [hideReview, showReview, showToast]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-1.5">
          <MessageSquareWarning className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
          <span>Moderasi Ulasan Pembeli (F-51)</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
          Moderasi Ulasan &amp; Rating
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
          Sembunyikan ulasan yang melanggar pedoman komunitas atau spam. Ulasan tersembunyi otomatis dikeluarkan dari perhitungan rating produk.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2" role="tablist" aria-label="Filter status ulasan">
        <button
          type="button"
          role="tab"
          aria-selected={filter === 'all'}
          onClick={() => setFilter('all')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            filter === 'all'
              ? 'bg-espresso text-white shadow-sm'
              : 'border border-border bg-white text-text-dark hover:bg-cream/60'
          )}
        >
          <span>Semua</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-mono',
              filter === 'all' ? 'bg-white/20 text-white' : 'bg-cream text-muted'
            )}
          >
            {reviews.length}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={filter === 'hidden'}
          onClick={() => setFilter('hidden')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            filter === 'hidden'
              ? 'bg-rose-700 text-white shadow-sm'
              : 'border border-border bg-white text-text-dark hover:bg-rose-50/40'
          )}
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Tersembunyi</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-mono',
              filter === 'hidden' ? 'bg-white/20 text-white' : 'bg-cream text-muted'
            )}
          >
            {hiddenCount}
          </span>
        </button>
      </div>

      {/* Review List */}
      {displayedReviews.length > 0 ? (
        <div className="space-y-4">
          {displayedReviews.map((review) => {
            const product = products.find((p) => p.id === review.productId);
            const isHidden = review.status === 'hidden';

            return (
              <article
                key={review.id}
                className={cn(
                  'rounded-2xl border bg-white p-5 sm:p-6 shadow-sm space-y-3 transition-colors',
                  isHidden ? 'border-rose-200 bg-rose-50/20' : 'border-border'
                )}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-white font-semibold text-sm"
                      aria-hidden="true"
                    >
                      {review.buyerInitial}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-semibold text-sm text-text-dark">
                          {review.buyerName}
                        </span>
                        <span className="font-mono text-[11px] text-muted">
                          Order {review.orderId}
                        </span>
                        <Badge variant={isHidden ? 'danger' : 'success'} size="xs">
                          {isHidden ? 'Tersembunyi' : 'Dipublikasikan'}
                        </Badge>
                      </div>
                      <div className="mt-1 flex flex-wrap items-center gap-2">
                        <StarRating
                          score={review.score}
                          showScore={false}
                          showReviewCount={false}
                          size="sm"
                        />
                        <span className="text-[11px] text-muted">
                          · {formatDate(review.createdAt)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <Button
                    variant={isHidden ? 'primary' : 'outline'}
                    size="sm"
                    onClick={() => handleToggleVisibility(review.id, review.status)}
                    leftIcon={
                      isHidden ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )
                    }
                  >
                    {isHidden ? 'Tampilkan' : 'Sembunyikan'}
                  </Button>
                </div>

                {/* Product link + live aggregate indicator */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/50 px-3.5 py-2 text-xs">
                  <Link
                    href={`/product/${review.productSlug}`}
                    className="inline-flex items-center gap-1.5 font-semibold text-primary hover:text-caramel transition-colors"
                  >
                    <span>{review.productName}</span>
                    <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  </Link>
                  <span className="text-[11px] text-muted">
                    Rating produk saat ini:{' '}
                    <strong className="font-mono text-primary">
                      {product?.rating
                        ? `${product.rating.score.toFixed(1)} (${product.rating.count} ulasan)`
                        : 'Belum ada ulasan aktif'}
                    </strong>
                  </span>
                </div>

                {/* Content */}
                <div className="space-y-1">
                  {review.title && (
                    <h2 className="font-bold text-sm text-text-dark">
                      &ldquo;{review.title}&rdquo;
                    </h2>
                  )}
                  <p className="text-sm text-text-dark/80 leading-relaxed">{review.body}</p>
                </div>

                {review.vendorReply && (
                  <div className="rounded-r-xl border-l-2 border-primary bg-cream p-3 text-xs space-y-1">
                    <span className="font-semibold text-primary block">Balasan Penjual:</span>
                    <p className="text-text-dark/80">&ldquo;{review.vendorReply}&rdquo;</p>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center text-sm text-muted">
          Tidak ada ulasan tersembunyi saat ini.
        </div>
      )}
    </div>
  );
}

export default function AdminReviewsPage() {
  return (
    <AdminGuard>
      <AdminReviewsContent />
    </AdminGuard>
  );
}

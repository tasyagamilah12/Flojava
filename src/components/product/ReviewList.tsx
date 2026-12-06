'use client';

import React, { useMemo } from 'react';
import { StarRating } from '@/components/ui/StarRating';
import { ReviewForm } from '@/components/product/ReviewForm';
import { VendorReplyForm } from '@/components/rfq/VendorReplyForm';
import { useReviewStore } from '@/stores/useReviewStore';
import { formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import { Lock } from 'lucide-react';

export interface ReviewListProps {
  productId: string;
  productName: string;
  // orderId passed from parent — if exists, show review form
  // if null, show "Selesaikan pesanan dulu" placeholder
  eligibleOrderId: string | null;
}

export function ReviewList({
  productId,
  productName,
  eligibleOrderId,
}: ReviewListProps) {
  const allReviews = useReviewStore((s) => s.reviews);

  const reviews = useMemo(() => {
    return allReviews
      .filter((r) => r.productId === productId && r.status === 'published')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [allReviews, productId]);

  // Aggregate ratings & percentages calculation
  const totalReviews = reviews.length;
  const avgScore = useMemo(() => {
    if (totalReviews === 0) return 0;
    const total = reviews.reduce((sum, r) => sum + r.score, 0);
    return Math.round((total / totalReviews) * 10) / 10;
  }, [reviews, totalReviews]);

  const scoreBreakdown = useMemo(() => {
    const counts: Record<number, number> = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach((r) => {
      const score = Math.min(5, Math.max(1, Math.round(r.score)));
      counts[score] = (counts[score] || 0) + 1;
    });

    return [5, 4, 3, 2, 1].map((star) => {
      const count = counts[star] || 0;
      const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
      return { star, count, percentage };
    });
  }, [reviews, totalReviews]);

  return (
    <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-8">
      {/* 1. Header & Overall Score */}
      <div>
        <h3 className="font-serif text-xl sm:text-2xl font-bold text-primary tracking-wide mb-3">
          ULASAN PEMBELI
        </h3>

        {totalReviews > 0 ? (
          <div className="flex flex-wrap items-center gap-2 sm:gap-3">
            <StarRating
              score={avgScore}
              showScore={false}
              showReviewCount={false}
              size="md"
            />
            <span className="text-base sm:text-lg font-bold text-text-dark">
              {avgScore.toFixed(1).replace('.', ',')} dari 5
            </span>
            <span className="text-sm text-muted">
              · {totalReviews} ulasan
            </span>
          </div>
        ) : (
          <p className="text-sm text-muted">
            Belum ada ulasan untuk komoditas ini. Jadilah yang pertama memberikan ulasan!
          </p>
        )}
      </div>

      {/* 2. Rating Breakdown Bar */}
      {totalReviews > 0 && (
        <div className="space-y-2.5 max-w-lg border-y border-border/60 py-5">
          {scoreBreakdown.map(({ star, percentage }) => (
            <div key={star} className="flex items-center gap-3 text-xs">
              {/* Star Representation */}
              <div
                className="flex items-center gap-0.5 shrink-0 w-20"
                aria-label={`${star} bintang`}
              >
                {[1, 2, 3, 4, 5].map((idx) => (
                  <svg
                    key={idx}
                    className={cn(
                      'w-3.5 h-3.5',
                      idx <= star ? 'fill-caramel text-caramel' : 'fill-border text-border'
                    )}
                    viewBox="0 0 24 24"
                    aria-hidden="true"
                  >
                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                  </svg>
                ))}
              </div>

              {/* 4px Bar */}
              <div className="h-1 flex-1 bg-border/60 rounded overflow-hidden">
                <div
                  className="h-1 bg-primary rounded transition-all duration-300"
                  style={{ width: `${percentage}%` }}
                />
              </div>

              {/* Percentage */}
              <span className="w-10 text-right font-mono text-muted text-xs shrink-0">
                {percentage}%
              </span>
            </div>
          ))}
        </div>
      )}

      {/* 3. Review Cards List */}
      {totalReviews > 0 && (
        <div className="divide-y divide-border/60 space-y-6">
          {reviews.map((review, idx) => (
            <div key={review.id} className={cn('space-y-2.5', idx > 0 && 'pt-6')}>
              {/* Reviewer Header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary text-white font-semibold text-sm shadow-xs"
                    aria-hidden="true"
                  >
                    {review.buyerInitial}
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-sm text-text-dark">
                        {review.buyerName}
                      </span>
                      <span className="text-xs text-muted">
                        · {formatDate(review.createdAt)}
                      </span>
                    </div>
                    <div className="mt-0.5">
                      <StarRating
                        score={review.score}
                        showScore={false}
                        showReviewCount={false}
                        size="sm"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Review Title & Body */}
              <div className="pl-0 sm:pl-[52px] space-y-1">
                {review.title && (
                  <h4 className="font-bold text-sm text-text-dark">
                    &ldquo;{review.title}&rdquo;
                  </h4>
                )}
                <p className="text-sm text-text-dark/85 leading-relaxed">
                  {review.body}
                </p>

                {/* Vendor Reply Block or Vendor Reply Form */}
                {review.vendorReply ? (
                  <div className="mt-3 rounded-r-xl border-l-2 border-primary bg-cream p-3 text-xs space-y-1">
                    <span className="font-semibold text-primary block">
                      Balasan Penjual:
                    </span>
                    <p className="text-text-dark/80 leading-relaxed">
                      &ldquo;{review.vendorReply}&rdquo;
                    </p>
                  </div>
                ) : (
                  <VendorReplyForm
                    reviewId={review.id}
                    onReplied={() => {}}
                  />
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 4. Action / Review Form Section */}
      <div className="pt-4 border-t border-border/60">
        {!eligibleOrderId ? (
          /* Placeholder if eligibleOrderId is null */
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-cream/50 p-4 text-center">
            <Lock className="h-4 w-4 text-muted shrink-0" aria-hidden="true" />
            <p className="text-xs text-muted">
              Selesaikan pesanan dulu untuk memberikan ulasan produk ini.
            </p>
          </div>
        ) : (
          /* Review Form directly visible for eligible orders */
          <ReviewForm
            productId={productId}
            orderId={eligibleOrderId}
            productName={productName}
          />
        )}
      </div>
    </div>
  );
}

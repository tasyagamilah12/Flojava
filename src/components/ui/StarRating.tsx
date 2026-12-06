'use client';

import React, { useId } from 'react';
import { cn } from '@/utils/cn';

export type StarRatingSize = 'xs' | 'sm' | 'md' | 'lg';

export interface StarRatingProps {
  score?: number | null;
  reviewCount?: number;
  showScore?: boolean;
  showReviewCount?: boolean;
  size?: StarRatingSize;
  className?: string;
}

const SIZE_MAP: Record<StarRatingSize, { px: number; textSize: string; gap: string }> = {
  xs: { px: 10, textSize: 'text-[10px]', gap: 'gap-0.5' },
  sm: { px: 12, textSize: 'text-xs', gap: 'gap-0.5' },
  md: { px: 16, textSize: 'text-sm', gap: 'gap-1' },
  lg: { px: 20, textSize: 'text-base', gap: 'gap-1' },
};

export function StarRating({
  score,
  reviewCount,
  showScore = true,
  showReviewCount = true,
  size = 'sm',
  className,
}: StarRatingProps) {
  const uniqueId = useId().replace(/:/g, '_');
  const sizeConfig = SIZE_MAP[size];

  // Empty state handling
  const hasRating = typeof score === 'number' && score > 0;

  if (!hasRating) {
    return (
      <div
        className={cn('inline-flex items-center gap-1.5 text-muted', sizeConfig.textSize, className)}
        aria-label="Belum ada ulasan"
      >
        <div className="flex items-center gap-0.5" aria-hidden="true">
          {[0, 1, 2, 3, 4].map((i) => (
            <svg
              key={i}
              width={sizeConfig.px}
              height={sizeConfig.px}
              viewBox="0 0 24 24"
              fill="none"
              stroke="#8A7668"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
            </svg>
          ))}
        </div>
        <span className="text-[11px] italic text-muted">Belum ada ulasan</span>
      </div>
    );
  }

  const validScore = Math.max(0, Math.min(5, score));

  return (
    <div
      className={cn('inline-flex items-center', sizeConfig.gap, sizeConfig.textSize, className)}
      aria-label={`Rating: ${validScore.toFixed(1)} dari 5 bintang (${reviewCount ?? 0} ulasan)`}
    >
      <div className="flex items-center gap-0.5" aria-hidden="true">
        {[0, 1, 2, 3, 4].map((index) => {
          const fillRatio = Math.max(0, Math.min(1, validScore - index));
          const fillPercent = Math.round(fillRatio * 100);
          const gradId = `${uniqueId}-grad-${index}`;

          return (
            <svg
              key={index}
              width={sizeConfig.px}
              height={sizeConfig.px}
              viewBox="0 0 24 24"
              className="shrink-0"
            >
              <defs>
                <linearGradient id={gradId} x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset={`${fillPercent}%`} stopColor="#C67B3A" />
                  <stop offset={`${fillPercent}%`} stopColor="#E6DFD3" />
                </linearGradient>
              </defs>
              <polygon
                points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"
                fill={`url(#${gradId})`}
                stroke="#C67B3A"
                strokeWidth="1.2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          );
        })}
      </div>

      {showScore && (
        <span className="font-semibold text-text-dark ml-0.5">
          {validScore.toFixed(1)}
        </span>
      )}

      {showReviewCount && typeof reviewCount === 'number' && (
        <span className="text-muted text-[11px]">
          ({reviewCount})
        </span>
      )}
    </div>
  );
}

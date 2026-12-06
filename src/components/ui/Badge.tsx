import React from 'react';
import { cn } from '@/utils/cn';
import { Star } from 'lucide-react';
import { ProductBadge } from '@/types/product';

export type BadgeVariant =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'outline'
  | 'sale'
  | 'muted';

export type BadgeSize = 'xs' | 'sm' | 'md';

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  dot?: boolean | 'pulse';
  iconLeft?: React.ReactNode;
  iconRight?: React.ReactNode;
  productBadge?: ProductBadge;
  as?: React.ElementType;
}

const VARIANT_MAP: Record<BadgeVariant, { bg: string; text: string; border: string; dotColor: string }> = {
  default: {
    bg: 'bg-primary/10',
    text: 'text-primary',
    border: 'border-primary/20',
    dotColor: 'bg-primary',
  },
  success: {
    bg: 'bg-emerald-50',
    text: 'text-emerald-800',
    border: 'border-emerald-200',
    dotColor: 'bg-emerald-600',
  },
  warning: {
    bg: 'bg-amber-50',
    text: 'text-amber-800',
    border: 'border-amber-200',
    dotColor: 'bg-amber-500',
  },
  danger: {
    bg: 'bg-rose-50',
    text: 'text-rose-800',
    border: 'border-rose-200',
    dotColor: 'bg-rose-500',
  },
  info: {
    bg: 'bg-sky-50',
    text: 'text-sky-800',
    border: 'border-sky-200',
    dotColor: 'bg-sky-500',
  },
  outline: {
    bg: 'bg-transparent',
    text: 'text-text-dark',
    border: 'border-border',
    dotColor: 'bg-secondary',
  },
  sale: {
    bg: 'bg-caramel/15',
    text: 'text-caramel font-bold',
    border: 'border-caramel/30',
    dotColor: 'bg-caramel',
  },
  muted: {
    bg: 'bg-cream',
    text: 'text-muted',
    border: 'border-border/60',
    dotColor: 'bg-muted',
  },
};

const SIZE_MAP: Record<BadgeSize, string> = {
  xs: 'text-[10px] px-1.5 py-0.5 gap-1',
  sm: 'text-xs px-2.5 py-0.5 gap-1.5',
  md: 'text-sm px-3 py-1 gap-2',
};

export function Badge({
  variant = 'default',
  size = 'sm',
  dot = false,
  iconLeft,
  iconRight,
  productBadge,
  as: Component = 'span',
  className,
  children,
  ...props
}: BadgeProps) {
  // Automatic mapping for product badges:
  // 'new' -> default, 'best-seller' -> success, 'limited' -> danger
  // 'pre-order' -> info, 'featured' -> default (with star icon)
  let resolvedVariant = variant;
  let resolvedIconLeft = iconLeft;
  let resolvedText = children;

  if (productBadge) {
    switch (productBadge) {
      case 'new':
        resolvedVariant = 'default';
        resolvedText = resolvedText ?? 'Baru';
        break;
      case 'best-seller':
        resolvedVariant = 'success';
        resolvedText = resolvedText ?? 'Terlaris';
        break;
      case 'limited':
        resolvedVariant = 'danger';
        resolvedText = resolvedText ?? 'Stok Terbatas';
        break;
      case 'pre-order':
        resolvedVariant = 'info';
        resolvedText = resolvedText ?? 'Pre-Order';
        break;
      case 'featured':
        resolvedVariant = 'default';
        resolvedIconLeft = resolvedIconLeft ?? <Star className="h-3 w-3 fill-primary text-primary" aria-hidden="true" />;
        resolvedText = resolvedText ?? 'Unggulan';
        break;
    }
  }

  const styles = VARIANT_MAP[resolvedVariant];

  return (
    <Component
      className={cn(
        'inline-flex items-center rounded-full border font-medium tracking-wide transition-colors',
        styles.bg,
        styles.text,
        styles.border,
        SIZE_MAP[size],
        className
      )}
      {...props}
    >
      {dot && (
        <span className="relative flex h-2 w-2">
          {dot === 'pulse' && (
            <span
              className={cn(
                'absolute inline-flex h-full w-full animate-ping rounded-full opacity-75',
                styles.dotColor
              )}
            />
          )}
          <span className={cn('relative inline-flex h-2 w-2 rounded-full', styles.dotColor)} />
        </span>
      )}

      {resolvedIconLeft && (
        <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
          {resolvedIconLeft}
        </span>
      )}

      <span>{resolvedText}</span>

      {iconRight && (
        <span className="inline-flex shrink-0 items-center justify-center" aria-hidden="true">
          {iconRight}
        </span>
      )}
    </Component>
  );
}

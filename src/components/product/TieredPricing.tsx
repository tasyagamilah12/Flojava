import React from 'react';
import { TieredPricing as TieredPricingType } from '@/types/product';
import { formatPrice, formatWeight } from '@/utils/formatters';
import { Badge } from '@/components/ui/Badge';
import { Sparkles, Layers } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface TieredPricingProps {
  tieredPricing: TieredPricingType[];
  className?: string;
}

export function TieredPricing({ tieredPricing, className }: TieredPricingProps) {
  if (!tieredPricing || tieredPricing.length === 0) {
    return null;
  }

  // Determine middle tier index for "TERBAIK" badge
  const bestTierIndex = tieredPricing.length > 1 ? Math.floor(tieredPricing.length / 2) : 0;

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-white shadow-sm', className)}>
      <div className="flex items-center justify-between border-b border-border bg-cream/50 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-caramel" aria-hidden="true" />
          <h4 className="font-serif text-base font-bold text-primary">
            Skema Harga Bertingkat Volume (B2B)
          </h4>
        </div>
        <span className="text-[11px] font-medium text-muted">
          Makin besar volume, makin efisien
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs" aria-label="Tabel harga bertingkat kuantitas">
          <thead>
            <tr className="border-b border-border/80 bg-cream/20 text-muted uppercase text-[10px] tracking-wider">
              <th scope="col" className="px-5 py-2.5 font-semibold">
                Kuantitas Volume
              </th>
              <th scope="col" className="px-5 py-2.5 font-semibold">
                Harga Bersih / kg
              </th>
              <th scope="col" className="px-5 py-2.5 text-right font-semibold">
                Status Penawaran
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border/60">
            {tieredPricing.map((tier, idx) => {
              const isBest = idx === bestTierIndex && tieredPricing.length > 1;

              // Format Volume label
              let volumeLabel = '';
              if (tier.maxKg === null) {
                volumeLabel = `> ${formatWeight(tier.minKg)}`;
              } else {
                volumeLabel = `${formatWeight(tier.minKg)} – ${formatWeight(tier.maxKg)}`;
              }

              return (
                <tr
                  key={idx}
                  className={cn(
                    'transition-colors',
                    isBest ? 'bg-primary/[0.03] font-medium' : 'hover:bg-cream/30'
                  )}
                >
                  <td className="px-5 py-3 text-text-dark font-medium">
                    {volumeLabel}
                  </td>
                  <td className="px-5 py-3">
                    <span className="font-serif text-sm font-bold text-primary">
                      {formatPrice(tier.pricePerKg)}
                    </span>
                    <span className="text-[11px] text-muted ml-0.5">/kg</span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {isBest ? (
                      <Badge variant="sale" size="xs" iconLeft={<Sparkles className="h-3 w-3" />}>
                        TERBAIK
                      </Badge>
                    ) : idx === tieredPricing.length - 1 ? (
                      <span className="text-[11px] font-semibold text-secondary">
                        Volume Grosir
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted">
                        Standar Lot
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

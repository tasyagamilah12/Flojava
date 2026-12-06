import React from 'react';
import { ProductSpec as ProductSpecType } from '@/types/product';
import { formatWeight } from '@/utils/formatters';
import {
  Sprout,
  Cog,
  Droplets,
  ShieldAlert,
  Mountain,
  Award,
  FileCheck2,
  Boxes,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ProductSpecProps {
  spec: ProductSpecType;
  stockKg?: number;
  className?: string;
}

export function ProductSpec({ spec, stockKg, className }: ProductSpecProps) {
  const specs = [
    {
      label: 'Varietas',
      value: spec.variety || 'Heirloom Typica & Line-S',
      icon: Sprout,
    },
    {
      label: 'Metode Proses',
      value: spec.process || 'Fully Washed',
      icon: Cog,
    },
    {
      label: 'Kadar Air (Moisture)',
      value: spec.moisture || '11.5% – 12.0%',
      icon: Droplets,
    },
    {
      label: 'Tingkat Cacat (Defect)',
      value: spec.defectRate || '< 2% (Grade 1)',
      icon: ShieldAlert,
    },
    {
      label: 'Ketinggian Tanam',
      value: spec.altitude || '1.400 – 1.600 MDPL',
      icon: Mountain,
    },
    {
      label: 'Cupping Score',
      value: spec.cuppingScore ? `${spec.cuppingScore} (Specialty Grade)` : '84.00 (Fine Specialty)',
      icon: Award,
      highlight: true,
    },
    {
      label: 'Sertifikasi Terverifikasi',
      value: spec.certifications?.length ? spec.certifications.join(', ') : 'Sertifikasi Mandiri Petani',
      icon: FileCheck2,
    },
    {
      label: 'Kapasitas Pasokan',
      value: stockKg ? `${formatWeight(stockKg)} Ready Stock` : '5.000 kg / Bulan',
      icon: Boxes,
    },
  ];

  return (
    <div className={cn('overflow-hidden rounded-2xl border border-border bg-white shadow-sm', className)}>
      <div className="border-b border-border bg-cream/50 px-6 py-4">
        <h3 className="font-serif text-xl font-bold text-primary">
          Spesifikasi Teknis &amp; Lembar Uji Kualitas
        </h3>
        <p className="text-xs text-text-dark/70 mt-0.5">
          Data parameter fisik dan sensori terverifikasi untuk kebutuhan sangrai (roastery) dan manufaktur B2B.
        </p>
      </div>

      <div className="grid grid-cols-1 divide-y divide-border/70 sm:grid-cols-2 sm:divide-y-0 sm:divide-x">
        {/* Left Column */}
        <div className="divide-y divide-border/70">
          {specs.slice(0, 4).map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-4 px-6 py-4 text-xs">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-secondary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-muted block text-[11px] font-medium uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className={cn('text-sm font-semibold text-text-dark', item.highlight && 'text-primary')}>
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Right Column */}
        <div className="divide-y divide-border/70">
          {specs.slice(4, 8).map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.label} className="flex items-center gap-4 px-6 py-4 text-xs">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cream text-secondary">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </div>
                <div>
                  <span className="text-muted block text-[11px] font-medium uppercase tracking-wider">
                    {item.label}
                  </span>
                  <span className={cn('text-sm font-semibold text-text-dark', item.highlight && 'text-caramel font-bold')}>
                    {item.value}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

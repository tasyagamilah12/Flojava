'use client';

import React, { useState, useCallback } from 'react';
import { formatPrice } from '@/utils/formatters';
import { ChevronDown, RotateCcw, X, SlidersHorizontal } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface FilterState {
  category: string;
  origins: string[];
  certifications: string[];
  availability: string;
  priceRange: [number, number];
}

export interface FilterSidebarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  onReset: () => void;
  isOpenMobile?: boolean;
  onCloseMobile?: () => void;
  totalResults?: number;
}

const CATEGORIES = [
  { id: 'all', label: 'Semua Kategori' },
  { id: 'coffee', label: 'Kopi & Cokelat' },
  { id: 'spices', label: 'Rempah Dapur' },
  { id: 'herbal', label: 'Herbal & Jamu' },
  { id: 'essential-oil', label: 'Minyak Atsiri' },
];

const ORIGINS = [
  'Aceh',
  'Jawa Barat',
  'Sulawesi Selatan',
  'Bali',
  'Nusa Tenggara Timur',
  'Jawa Timur & Aceh',
];

const CERTIFICATIONS = [
  'Organik Indonesia',
  'Fair Trade',
  'Indikasi Geografis',
  'Rainforest Alliance',
  'Halal Indonesia',
];

const AVAILABILITIES = [
  { id: 'all', label: 'Semua Status' },
  { id: 'in-stock', label: 'Tersedia Sekarang' },
  { id: 'pre-order', label: 'Pre-Order / Panen Mendatang' },
];

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  isOpenMobile = false,
  onCloseMobile,
  totalResults,
}: FilterSidebarProps) {
  // Collapsible section state
  const [openSections, setOpenSections] = useState({
    category: true,
    origin: true,
    cert: true,
    availability: true,
    price: true,
  });

  const toggleSection = useCallback((section: keyof typeof openSections) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  }, []);

  const handleCategoryChange = useCallback(
    (cat: string) => {
      onChange({ ...filters, category: cat });
    },
    [filters, onChange]
  );

  const handleOriginToggle = useCallback(
    (origin: string) => {
      const exists = filters.origins.includes(origin);
      const nextOrigins = exists
        ? filters.origins.filter((o) => o !== origin)
        : [...filters.origins, origin];
      onChange({ ...filters, origins: nextOrigins });
    },
    [filters, onChange]
  );

  const handleCertToggle = useCallback(
    (cert: string) => {
      const exists = filters.certifications.includes(cert);
      const nextCerts = exists
        ? filters.certifications.filter((c) => c !== cert)
        : [...filters.certifications, cert];
      onChange({ ...filters, certifications: nextCerts });
    },
    [filters, onChange]
  );

  const handleAvailabilityChange = useCallback(
    (avail: string) => {
      onChange({ ...filters, availability: avail });
    },
    [filters, onChange]
  );

  const handleMaxPriceChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const max = Number(e.target.value);
      onChange({ ...filters, priceRange: [filters.priceRange[0], max] });
    },
    [filters, onChange]
  );

  const sidebarContent = (
    <div className="flex flex-col gap-6">
      {/* Header with Title and Reset */}
      <div className="flex items-center justify-between border-b border-border pb-4">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-primary" aria-hidden="true" />
          <h2 className="font-serif text-lg font-bold text-primary">Filter Produk</h2>
          {typeof totalResults === 'number' && (
            <span className="rounded-full bg-cream px-2 py-0.5 text-[11px] font-semibold text-muted">
              {totalResults}
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={onReset}
          aria-label="Reset semua filter"
          className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-caramel transition-colors"
        >
          <RotateCcw className="h-3 w-3" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* 1. Kategori */}
      <div className="border-b border-border/80 pb-5">
        <button
          type="button"
          onClick={() => toggleSection('category')}
          aria-expanded={openSections.category}
          className="flex w-full items-center justify-between text-left text-sm font-bold text-primary"
        >
          <span>Kategori</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-200',
              openSections.category && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {openSections.category && (
          <div className="mt-3 flex flex-col gap-2">
            {CATEGORIES.map((cat) => (
              <label
                key={cat.id}
                className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1 text-xs text-text-dark hover:bg-cream/60 transition-colors"
              >
                <div className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === cat.id}
                    onChange={() => handleCategoryChange(cat.id)}
                    className="h-3.5 w-3.5 text-primary focus:ring-primary accent-primary"
                  />
                  <span className={cn(filters.category === cat.id && 'font-semibold text-primary')}>
                    {cat.label}
                  </span>
                </div>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 2. Asal Daerah */}
      <div className="border-b border-border/80 pb-5">
        <button
          type="button"
          onClick={() => toggleSection('origin')}
          aria-expanded={openSections.origin}
          className="flex w-full items-center justify-between text-left text-sm font-bold text-primary"
        >
          <span>Asal Daerah</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-200',
              openSections.origin && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {openSections.origin && (
          <div className="mt-3 flex flex-col gap-2">
            {ORIGINS.map((origin) => {
              const isChecked = filters.origins.includes(origin);
              return (
                <label
                  key={origin}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-text-dark hover:bg-cream/60 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleOriginToggle(origin)}
                    className="h-3.5 w-3.5 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <span className={cn(isChecked && 'font-semibold text-primary')}>
                    {origin}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 3. Sertifikasi */}
      <div className="border-b border-border/80 pb-5">
        <button
          type="button"
          onClick={() => toggleSection('cert')}
          aria-expanded={openSections.cert}
          className="flex w-full items-center justify-between text-left text-sm font-bold text-primary"
        >
          <span>Sertifikasi</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-200',
              openSections.cert && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {openSections.cert && (
          <div className="mt-3 flex flex-col gap-2">
            {CERTIFICATIONS.map((cert) => {
              const isChecked = filters.certifications.includes(cert);
              return (
                <label
                  key={cert}
                  className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-text-dark hover:bg-cream/60 transition-colors"
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() => handleCertToggle(cert)}
                    className="h-3.5 w-3.5 rounded text-primary focus:ring-primary accent-primary"
                  />
                  <span className={cn(isChecked && 'font-semibold text-primary')}>
                    {cert}
                  </span>
                </label>
              );
            })}
          </div>
        )}
      </div>

      {/* 4. Ketersediaan */}
      <div className="border-b border-border/80 pb-5">
        <button
          type="button"
          onClick={() => toggleSection('availability')}
          aria-expanded={openSections.availability}
          className="flex w-full items-center justify-between text-left text-sm font-bold text-primary"
        >
          <span>Ketersediaan</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-200',
              openSections.availability && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {openSections.availability && (
          <div className="mt-3 flex flex-col gap-2">
            {AVAILABILITIES.map((avail) => (
              <label
                key={avail.id}
                className="flex cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-xs text-text-dark hover:bg-cream/60 transition-colors"
              >
                <input
                  type="radio"
                  name="availability"
                  checked={filters.availability === avail.id}
                  onChange={() => handleAvailabilityChange(avail.id)}
                  className="h-3.5 w-3.5 text-primary focus:ring-primary accent-primary"
                />
                <span className={cn(filters.availability === avail.id && 'font-semibold text-primary')}>
                  {avail.label}
                </span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* 5. Rentang Harga */}
      <div>
        <button
          type="button"
          onClick={() => toggleSection('price')}
          aria-expanded={openSections.price}
          className="flex w-full items-center justify-between text-left text-sm font-bold text-primary"
        >
          <span>Maksimal Harga / kg</span>
          <ChevronDown
            className={cn(
              'h-4 w-4 text-muted transition-transform duration-200',
              openSections.price && 'rotate-180'
            )}
            aria-hidden="true"
          />
        </button>

        {openSections.price && (
          <div className="mt-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-primary">
              <span className="text-muted">Sampai:</span>
              <span className="rounded-md bg-cream px-2 py-1 text-caramel font-bold font-mono">
                {formatPrice(filters.priceRange[1])}
              </span>
            </div>

            <input
              type="range"
              min={50000}
              max={500000}
              step={10000}
              value={filters.priceRange[1]}
              onChange={handleMaxPriceChange}
              aria-label="Batas maksimal harga per kilogram"
              className="w-full accent-caramel cursor-pointer"
            />

            <div className="flex justify-between text-[10px] text-muted font-mono">
              <span>Rp 50 rb</span>
              <span>Rp 500 rb</span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Sticky Sidebar (280px) */}
      <aside
        aria-label="Filter Katalog Desktop"
        className="hidden lg:block w-[280px] shrink-0 sticky top-24 self-start rounded-2xl border border-border bg-white p-6 shadow-sm"
      >
        {sidebarContent}
      </aside>

      {/* Mobile Bottom Sheet Drawer */}
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-50 flex flex-col justify-end lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Filter Katalog Mobile"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm animate-in fade-in"
            onClick={onCloseMobile}
            aria-hidden="true"
          />

          {/* Bottom Sheet Modal */}
          <div className="relative z-10 max-h-[85vh] overflow-y-auto rounded-t-3xl border-t border-border bg-[#FDFBF7] p-6 shadow-2xl animate-in slide-in-from-bottom duration-300">
            {/* Sheet Handle */}
            <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-border" />

            <div className="flex items-center justify-between pb-3 border-b border-border mb-4">
              <span className="font-serif text-xl font-bold text-primary">Filter Komoditas</span>
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Tutup panel filter"
                className="rounded-lg p-1 text-muted hover:bg-cream"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {sidebarContent}

            <div className="mt-8 border-t border-border pt-4">
              <button
                type="button"
                onClick={onCloseMobile}
                className="w-full rounded-xl bg-primary py-3 text-center text-sm font-semibold text-white shadow-md active:scale-[0.98]"
              >
                Terapkan Filter ({totalResults ?? 0} Produk)
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

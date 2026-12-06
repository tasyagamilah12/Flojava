'use client';

import React, { useState, useMemo, useCallback, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useProductStore } from '@/stores/useProductStore';
import { useRoleStore } from '@/stores/useRoleStore';
import { ProductGrid } from '@/components/marketplace/ProductGrid';
import { FilterSidebar, FilterState } from '@/components/marketplace/FilterSidebar';
import { ProductCardSkeleton } from '@/components/marketplace/ProductCard';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  Search,
  SlidersHorizontal,
  Coffee,
  Plus,
  ArrowUpDown,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/utils/cn';

type SortOption = 'terbaru' | 'harga-terendah' | 'rating-tertinggi' | 'stok-terbanyak';
type ListingFilter = 'all' | 'b2b-bulk' | 'b2c-retail';

function MarketplaceContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const products = useProductStore((s) => s.products);
  const role = useRoleStore((s) => s.role);

  const [isLoading, setIsLoading] = useState(true);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  // Search input state
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const [sortBy, setSortBy] = useState<SortOption>('terbaru');
  const [listingFilter, setListingFilter] = useState<ListingFilter>('all');

  // Filter state
  const initialCategory = searchParams.get('category') || 'all';
  const initialOrigin = searchParams.get('origin');

  const [filters, setFilters] = useState<FilterState>({
    category: initialCategory,
    origins: initialOrigin ? [initialOrigin] : [],
    certifications: [],
    availability: 'all',
    priceRange: [50000, 500000],
  });

  // Simulated brief loading on initial mount
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, 350);
    return () => clearTimeout(timer);
  }, []);

  // Sync state to URL search params
  const syncToURL = useCallback(
    (newFilters: FilterState, query: string) => {
      const params = new URLSearchParams();
      if (query.trim()) params.set('q', query.trim());
      if (newFilters.category !== 'all') params.set('category', newFilters.category);
      if (newFilters.origins.length === 1) params.set('origin', newFilters.origins[0]);

      const queryString = params.toString();
      router.replace(queryString ? `/marketplace?${queryString}` : '/marketplace', {
        scroll: false,
      });
    },
    [router]
  );

  const handleFilterChange = useCallback(
    (newFilters: FilterState) => {
      setFilters(newFilters);
      syncToURL(newFilters, searchQuery);
    },
    [searchQuery, syncToURL]
  );

  const handleSearchChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const query = e.target.value;
      setSearchQuery(query);
      syncToURL(filters, query);
    },
    [filters, syncToURL]
  );

  const handleResetFilters = useCallback(() => {
    const defaultFilters: FilterState = {
      category: 'all',
      origins: [],
      certifications: [],
      availability: 'all',
      priceRange: [50000, 500000],
    };
    setFilters(defaultFilters);
    setSearchQuery('');
    router.replace('/marketplace', { scroll: false });
  }, [router]);

  // Filter & Sort Logic
  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      // 1. Search Query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(q) || p.shortName.toLowerCase().includes(q);
        const matchesOrigin = p.origin.region.toLowerCase().includes(q) || p.origin.province.toLowerCase().includes(q);
        const matchesFlavors = p.spec.flavorNotes?.some((n) => n.toLowerCase().includes(q));
        if (!matchesName && !matchesOrigin && !matchesFlavors) return false;
      }

      // 2. Category
      if (filters.category !== 'all' && p.category !== filters.category) {
        return false;
      }

      // 3. Origins
      if (filters.origins.length > 0) {
        const matchesOrigin = filters.origins.some((o) =>
          p.origin.province.toLowerCase().includes(o.toLowerCase())
        );
        if (!matchesOrigin) return false;
      }

      // 4. Certifications
      if (filters.certifications.length > 0) {
        const productCerts = p.spec.certifications || [];
        const matchesCert = filters.certifications.some((c) =>
          productCerts.some((pc) => pc.toLowerCase().includes(c.toLowerCase()))
        );
        if (!matchesCert) return false;
      }

      // 5. Availability
      if (filters.availability === 'in-stock' && p.stock !== 'in-stock' && p.stock !== 'low-stock') {
        return false;
      }
      if (filters.availability === 'pre-order' && p.stock !== 'pre-order') {
        return false;
      }

      // 6. Price range
      if (p.price > filters.priceRange[1]) {
        return false;
      }

      // 7. Listing type filter
      if (listingFilter !== 'all' && p.listingType !== listingFilter) {
        return false;
      }

      return true;
    });
  }, [products, searchQuery, filters, listingFilter]);

  // Sorted Products
  const sortedProducts = useMemo(() => {
    const list = [...filteredProducts];
    switch (sortBy) {
      case 'harga-terendah':
        return list.sort((a, b) => a.price - b.price);
      case 'rating-tertinggi':
        return list.sort((a, b) => (b.rating?.score ?? 0) - (a.rating?.score ?? 0));
      case 'stok-terbanyak':
        return list.sort((a, b) => b.stockKg - a.stockKg);
      case 'terbaru':
      default:
        return list;
    }
  }, [filteredProducts, sortBy]);

  const isSeller = role === 'seller';

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Page Title & Breadcrumb Header */}
      <div className="mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-caramel mb-1">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Katalog Komoditas Spesialti</span>
            </div>
            <h1 className="font-serif text-3xl font-bold tracking-tight text-primary sm:text-4xl">
              Marketplace Kopi &amp; Hasil Bumi
            </h1>
          </div>

          {/* Result Count and Sort Select */}
          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-xs text-muted font-medium">
              Menampilkan {sortedProducts.length} produk
            </span>

            <div className="flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs text-text-dark shadow-sm">
              <ArrowUpDown className="h-3.5 w-3.5 text-secondary" aria-hidden="true" />
              <label htmlFor="sort-select" className="text-muted font-normal">
                Urutkan:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="bg-transparent font-semibold text-primary focus:outline-none cursor-pointer"
              >
                <option value="terbaru">Terbaru</option>
                <option value="harga-terendah">Harga Terendah</option>
                <option value="rating-tertinggi">Rating Tertinggi</option>
                <option value="stok-terbanyak">Stok Terbanyak</option>
              </select>
            </div>

            {/* Mobile Filter Trigger Button */}
            <button
              type="button"
              onClick={() => setMobileFilterOpen(true)}
              aria-label="Buka filter produk"
              className="flex items-center gap-1.5 rounded-xl border border-border bg-white px-3 py-2 text-xs font-semibold text-primary lg:hidden shadow-sm hover:border-caramel"
            >
              <SlidersHorizontal className="h-4 w-4 text-caramel" aria-hidden="true" />
              <span>Filter</span>
            </button>
          </div>
        </div>

        {/* Full-width Search Bar */}
        <div className="mt-5 relative w-full">
          <Search
            className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={handleSearchChange}
            placeholder="Cari nama kopi, asal daerah (Gayo, Toraja, Bajawa), atau aroma notes (Dark Chocolate, Floral)..."
            aria-label="Pencarian katalog produk"
            className="w-full rounded-2xl border border-border bg-white pl-12 pr-4 py-3.5 text-sm text-text-dark shadow-sm transition-all focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 placeholder:text-muted"
          />
        </div>

        {/* Listing Type Filter Tabs */}
        <div className="mt-4 flex items-center gap-1.5" role="tablist" aria-label="Filter tipe penjualan">
          {([
            { value: 'all',        label: 'Semua',         count: products.length },
            { value: 'b2b-bulk',   label: 'Grosir (B2B)',  count: products.filter(p => p.listingType === 'b2b-bulk').length },
            { value: 'b2c-retail', label: 'Eceran (B2C)',  count: products.filter(p => p.listingType === 'b2c-retail').length },
          ] as { value: ListingFilter; label: string; count: number }[]).map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              id={`listing-tab-${tab.value}`}
              aria-selected={listingFilter === tab.value}
              onClick={() => setListingFilter(tab.value)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-xs font-semibold transition-all duration-150',
                listingFilter === tab.value
                  ? 'border-primary bg-primary text-white shadow-sm'
                  : 'border-border bg-white text-text-dark hover:border-caramel hover:text-primary'
              )}
            >
              {tab.label}
              <span className={cn(
                'rounded-full px-1.5 py-0.5 text-[10px] font-bold',
                listingFilter === tab.value ? 'bg-white/20 text-white' : 'bg-cream text-muted'
              )}>
                {tab.count}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Layout: FilterSidebar (Left) + ProductGrid (Right) */}
      <div className="flex gap-8 items-start">
        {/* Filter Sidebar (Desktop & Mobile Drawer) */}
        <FilterSidebar
          filters={filters}
          onChange={handleFilterChange}
          onReset={handleResetFilters}
          isOpenMobile={mobileFilterOpen}
          onCloseMobile={() => setMobileFilterOpen(false)}
          totalResults={sortedProducts.length}
        />

        {/* Product Grid Area */}
        <div className="flex-1 w-full min-w-0">
          {isLoading ? (
            /* Loading skeletons */
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <ProductCardSkeleton key={i} />
              ))}
            </div>
          ) : sortedProducts.length > 0 ? (
            /* Populated Grid */
            <ProductGrid products={sortedProducts} />
          ) : (
            /* Empty State */
            <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-border bg-white/60 p-12 text-center shadow-sm">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-cream text-secondary mb-4">
                <Coffee className="h-8 w-8" aria-hidden="true" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-primary">
                Tidak ada produk ditemukan
              </h3>
              <p className="mt-2 max-w-md text-sm text-text-dark/70">
                Pencarian &quot;{searchQuery}&quot; atau kombinasi filter aktif tidak menemukan hasil komoditas yang cocok.
              </p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleResetFilters}
                className="mt-6"
              >
                Reset Semua Filter
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Add Product Button for Seller Mode */}
      {isSeller && (
        <div className="fixed bottom-20 sm:bottom-8 left-1/2 -translate-x-1/2 z-40">
          <button
            type="button"
            onClick={() => setAddModalOpen(true)}
            aria-label="Buka form tambah produk komoditas baru"
            className="flex items-center gap-2 rounded-full bg-caramel px-5 py-3 text-sm font-bold text-white shadow-2xl transition-all hover:bg-[#b56e30] hover:scale-105 active:scale-95 border border-white/20"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>+ Tambah Produk Baru</span>
          </button>
        </div>
      )}

      {/* Add Product Modal (Seller Mode Demo) */}
      <Modal
        isOpen={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Daftarkan Komoditas Baru"
        description="Lengkapi informasi batch panen & spesifikasi teknis untuk penawaran B2B."
        size="lg"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            alert('Produk berhasil didaftarkan ke katalog Flojava (Simulasi Demo)!');
            setAddModalOpen(false);
          }}
          className="space-y-4 pt-2"
        >
          <div>
            <label className="block text-xs font-semibold text-text-dark mb-1">
              Nama Lengkap Komoditas
            </label>
            <input
              type="text"
              required
              defaultValue="Arabica Kerinci Mountain Honey Reserve"
              className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">
                Kategori
              </label>
              <select className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none">
                <option value="coffee">Kopi Spesialti</option>
                <option value="cocoa">Kakao Fermentasi</option>
                <option value="spices">Rempah Nusantara</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">
                Asal Wilayah (Provinsi &amp; Daerah)
              </label>
              <input
                type="text"
                required
                defaultValue="Kayu Aro, Jambi · Sumatera"
                className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">
                Harga Dasar (/kg)
              </label>
              <input
                type="number"
                required
                defaultValue={115000}
                className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm font-mono focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">
                Total Stok (kg)
              </label>
              <input
                type="number"
                required
                defaultValue={3500}
                className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm font-mono focus:border-primary focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-dark mb-1">
                Min. Order (kg)
              </label>
              <input
                type="number"
                required
                defaultValue={50}
                className="w-full rounded-xl border border-border px-3.5 py-2.5 text-sm font-mono focus:border-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <Button
              variant="outline"
              size="md"
              onClick={() => setAddModalOpen(false)}
            >
              Batal
            </Button>
            <Button
              type="submit"
              variant="primary"
              size="md"
            >
              Simpan &amp; Publikasikan
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default function MarketplacePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted">
          Memuat marketplace...
        </div>
      }
    >
      <MarketplaceContent />
    </Suspense>
  );
}

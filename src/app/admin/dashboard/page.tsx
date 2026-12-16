'use client';

import React, { useMemo, useCallback, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AdminGuard } from '@/components/layout/AdminGuard';
import { useAdminStore } from '@/stores/useAdminStore';
import { useToastStore } from '@/stores/useToastStore';
import {
  getKpis,
  getGmvSeries,
  getCategoryShare,
  getTopVendors,
  toCsv,
} from '@/services/adminService';
import { BarChart } from '@/components/admin/charts/BarChart';
import { DonutChart } from '@/components/admin/charts/DonutChart';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatPrice, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import {
  ShieldCheck,
  TrendingUp,
  TrendingDown,
  Wallet,
  Percent,
  Store,
  Clock,
  Download,
  ArrowRight,
  Activity,
  Award,
} from 'lucide-react';

interface ActivityEntry {
  id: string;
  title: string;
  subtitle: string;
  date: string;
  badge: string;
  badgeVariant: 'success' | 'warning' | 'danger' | 'info';
}

function TrendPill({ pct }: { pct: number | null }) {
  if (pct === null) return null;
  const isUp = pct >= 0;
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold',
        isUp ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'
      )}
    >
      {isUp ? (
        <TrendingUp className="h-3 w-3" aria-hidden="true" />
      ) : (
        <TrendingDown className="h-3 w-3" aria-hidden="true" />
      )}
      <span>
        {isUp ? '+' : ''}
        {pct}% vs periode lalu
      </span>
    </span>
  );
}

function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const rangeParam = searchParams.get('range');
  const rangeDays = rangeParam === '7' ? 7 : 30;

  const vendors = useAdminStore((s) => s.vendors);
  const complaints = useAdminStore((s) => s.complaints);
  const transactions = useAdminStore((s) => s.transactions);
  const showToast = useToastStore((s) => s.showToast);

  const kpis = useMemo(
    () => getKpis(transactions, vendors, rangeDays),
    [transactions, vendors, rangeDays]
  );

  const gmvSeries = useMemo(
    () => getGmvSeries(transactions, rangeDays),
    [transactions, rangeDays]
  );

  const categoryShare = useMemo(
    () => getCategoryShare(transactions, rangeDays),
    [transactions, rangeDays]
  );

  const topVendors = useMemo(
    () => getTopVendors(transactions, vendors, rangeDays, 5),
    [transactions, vendors, rangeDays]
  );

  const recentActivities = useMemo<ActivityEntry[]>(() => {
    const items: ActivityEntry[] = [];

    vendors.slice(0, 4).forEach((v) => {
      items.push({
        id: `act-ven-${v.id}`,
        title:
          v.status === 'pending'
            ? `Pendaftaran baru: ${v.businessName}`
            : v.status === 'approved'
            ? `Vendor terverifikasi: ${v.businessName}`
            : `Status vendor (${v.status}): ${v.businessName}`,
        subtitle: v.city,
        date: v.verifiedAt ?? v.submittedAt,
        badge: v.status === 'pending' ? 'Menunggu' : v.status === 'approved' ? 'Aktif' : v.status,
        badgeVariant: v.status === 'pending' ? 'warning' : v.status === 'approved' ? 'success' : 'info',
      });
    });

    complaints.slice(0, 3).forEach((c) => {
      items.push({
        id: `act-cmp-${c.id}`,
        title: `Komplain ${c.orderNumber} (${c.buyerName})`,
        subtitle: c.productName,
        date: c.resolvedAt ?? c.createdAt,
        badge: c.status === 'open' ? 'Terbuka' : 'Selesai',
        badgeVariant: c.status === 'open' ? 'danger' : 'success',
      });
    });

    return items
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 6);
  }, [vendors, complaints]);

  const handleRangeChange = useCallback(
    (nextRange: 7 | 30) => {
      router.replace(`/admin/dashboard?range=${nextRange}`, { scroll: false });
    },
    [router]
  );

  const handleExportCsv = useCallback(() => {
    const csv = toCsv(transactions);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `flojava-laporan-transaksi-${rangeDays}h.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Laporan transaksi (${transactions.length} baris) berhasil diunduh.`, 'success');
  }, [transactions, rangeDays, showToast]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-6">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full bg-espresso px-3 py-1 text-xs font-semibold text-white mb-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
            <span>Panel Tata Kelola Admin Flojava</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
            Dashboard Eksekutif Platform
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
            Ringkasan GMV transaksi terbayar, pendapatan komisi 5%, performa vendor, dan antrean verifikasi.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Period Toggle */}
          <div
            role="group"
            aria-label="Pilih rentang waktu analisis"
            className="inline-flex rounded-xl border border-border bg-white p-1 shadow-xs"
          >
            <button
              type="button"
              onClick={() => handleRangeChange(7)}
              aria-pressed={rangeDays === 7}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                rangeDays === 7
                  ? 'bg-espresso text-white shadow-xs'
                  : 'text-text-dark/70 hover:text-primary'
              )}
            >
              7 hari
            </button>
            <button
              type="button"
              onClick={() => handleRangeChange(30)}
              aria-pressed={rangeDays === 30}
              className={cn(
                'rounded-lg px-3.5 py-1.5 text-xs font-bold transition-colors',
                rangeDays === 30
                  ? 'bg-espresso text-white shadow-xs'
                  : 'text-text-dark/70 hover:text-primary'
              )}
            >
              30 hari
            </button>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={handleExportCsv}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Unduh Laporan CSV
          </Button>
        </div>
      </div>

      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Card 1: GMV */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                GMV ({rangeDays} Hari)
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-primary mt-1 block">
                {formatPrice(kpis.gmv)}
              </span>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cream text-primary">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted">{kpis.paidOrders} transaksi terbayar</span>
            <TrendPill pct={kpis.gmvChangePct} />
          </div>
        </div>

        {/* Card 2: Commission 5% */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                Komisi Platform (5%)
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-caramel mt-1 block">
                {formatPrice(kpis.commission)}
              </span>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-caramel/15 text-caramel">
              <Percent className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="text-muted">Flat 5% dari transaksi paid</span>
            <TrendPill pct={kpis.gmvChangePct} />
          </div>
        </div>

        {/* Card 3: Active Vendors */}
        <div className="rounded-2xl border border-border bg-white p-5 shadow-sm flex flex-col justify-between gap-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-muted block">
                Vendor Aktif
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-primary mt-1 block">
                {kpis.activeVendors}
              </span>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
              <Store className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <Link
            href="/admin/vendors?status=approved"
            className="inline-flex items-center gap-1 text-xs font-semibold text-secondary hover:text-caramel transition-colors"
          >
            <span>Lihat daftar vendor aktif</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>

        {/* Card 4: Pending Verifications */}
        <Link
          href="/admin/vendors?status=pending"
          className="group rounded-2xl border border-amber-200 bg-amber-50/40 p-5 shadow-sm flex flex-col justify-between gap-3 transition-all hover:border-caramel hover:bg-amber-50/70"
        >
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 block">
                Verifikasi Pending
              </span>
              <span className="font-serif text-2xl sm:text-3xl font-bold text-amber-900 mt-1 block">
                {kpis.pendingVendors}
              </span>
            </div>
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-800">
              <Clock className="h-5 w-5" aria-hidden="true" />
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-900 group-hover:translate-x-0.5 transition-transform">
            <span>Tinjau pengajuan vendor</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
        </Link>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="lg:col-span-7 rounded-3xl border border-border bg-white p-6 shadow-sm space-y-4 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border/70 pb-3">
            <div>
              <h2 className="font-serif text-xl font-bold text-primary">
                Tren GMV Harian ({rangeDays} Hari Terakhir)
              </h2>
              <p className="text-xs text-muted">
                Hanya menghitung transaksi berstatus paid; batang karamel menandai puncak harian.
              </p>
            </div>
          </div>
          <BarChart data={gmvSeries} title={`Tren GMV Harian (${rangeDays} Hari)`} />
        </section>

        <section className="lg:col-span-5 rounded-3xl border border-border bg-white p-6 shadow-sm space-y-4 min-w-0">
          <div className="border-b border-border/70 pb-3">
            <h2 className="font-serif text-xl font-bold text-primary">
              Komposisi Kategori Komoditas
            </h2>
            <p className="text-xs text-muted">
              Distribusi nilai transaksi terbayar berdasarkan rumpun produk.
            </p>
          </div>
          <DonutChart
            data={categoryShare}
            title={`Komposisi GMV per Kategori (${rangeDays} Hari)`}
          />
        </section>
      </div>

      {/* Bottom Row: Top Vendors & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Top 5 Vendors Table */}
        <section className="lg:col-span-7 rounded-3xl border border-border bg-white shadow-sm overflow-hidden min-w-0">
          <div className="flex items-center justify-between border-b border-border bg-cream/40 px-6 py-4">
            <div className="flex items-center gap-2">
              <Award className="h-4 w-4 text-caramel" aria-hidden="true" />
              <h2 className="font-serif text-lg font-bold text-primary">
                Vendor Teratas ({rangeDays} Hari)
              </h2>
            </div>
            <Link
              href="/admin/vendors"
              className="text-xs font-semibold text-secondary hover:text-caramel underline underline-offset-4"
            >
              Kelola Semua
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs" aria-label="Tabel vendor teratas">
              <thead>
                <tr className="border-b border-border/80 bg-cream/20 text-muted uppercase text-[10px] tracking-wider">
                  <th scope="col" className="px-6 py-3 font-bold">#</th>
                  <th scope="col" className="px-6 py-3 font-bold">Nama Usaha</th>
                  <th scope="col" className="px-6 py-3 font-bold">Kota</th>
                  <th scope="col" className="px-6 py-3 text-right font-bold">GMV Periode</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {topVendors.length > 0 ? (
                  topVendors.map((entry, idx) => (
                    <tr key={entry.vendor.id} className="hover:bg-cream/30 transition-colors">
                      <td className="px-6 py-3.5 font-mono font-bold text-caramel">
                        {idx + 1}
                      </td>
                      <td className="px-6 py-3.5">
                        <div className="font-semibold text-text-dark">{entry.vendor.businessName}</div>
                        <div className="text-[11px] text-muted">{entry.vendor.productCount} produk aktif</div>
                      </td>
                      <td className="px-6 py-3.5 text-text-dark/75">{entry.vendor.city}</td>
                      <td className="px-6 py-3.5 text-right font-mono font-bold text-primary">
                        {formatPrice(entry.gmv)}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="px-6 py-8 text-center text-muted">
                      Belum ada transaksi terbayar pada periode ini.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* Recent Activity List */}
        <section className="lg:col-span-5 rounded-3xl border border-border bg-white shadow-sm overflow-hidden min-w-0">
          <div className="flex items-center gap-2 border-b border-border bg-cream/40 px-6 py-4">
            <Activity className="h-4 w-4 text-secondary" aria-hidden="true" />
            <h2 className="font-serif text-lg font-bold text-primary">
              Aktivitas Terbaru
            </h2>
          </div>

          <ul className="divide-y divide-border/60">
            {recentActivities.map((act) => (
              <li key={act.id} className="px-6 py-3.5 flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-text-dark truncate">{act.title}</p>
                  <p className="text-[11px] text-muted mt-0.5 truncate">{act.subtitle}</p>
                  <span className="text-[10px] font-mono text-muted/80 mt-0.5 block">
                    {formatDate(act.date)}
                  </span>
                </div>
                <Badge variant={act.badgeVariant} size="xs" className="shrink-0">
                  {act.badge}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <AdminGuard>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted">
            Memuat dashboard admin...
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </AdminGuard>
  );
}

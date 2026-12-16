'use client';

import React, { useState, useMemo, useCallback, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AdminGuard } from '@/components/layout/AdminGuard';
import { useAdminStore } from '@/stores/useAdminStore';
import { VendorRecord, VendorStatus } from '@/types/admin';
import { Badge, BadgeVariant } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatPrice, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import {
  Store,
  ShieldCheck,
  Check,
  X,
  Eye,
  MapPin,
  Package,
  AlertTriangle,
  Power,
  RotateCcw,
} from 'lucide-react';

type VendorFilter = 'all' | VendorStatus;

const STATUS_BADGE_MAP: Record<VendorStatus, { label: string; variant: BadgeVariant }> = {
  pending: { label: 'Pending', variant: 'warning' },
  approved: { label: 'Vendor Terverifikasi', variant: 'success' },
  rejected: { label: 'Ditolak', variant: 'danger' },
  inactive: { label: 'Nonaktif', variant: 'muted' },
};

const FILTER_TABS: { value: VendorFilter; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Aktif' },
  { value: 'rejected', label: 'Ditolak' },
  { value: 'inactive', label: 'Nonaktif' },
];

function isValidStatusFilter(val: string | null): val is VendorStatus {
  return val === 'pending' || val === 'approved' || val === 'rejected' || val === 'inactive';
}

function AdminVendorsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const statusParam = searchParams.get('status');
  const activeFilter: VendorFilter = isValidStatusFilter(statusParam) ? statusParam : 'all';

  const vendors = useAdminStore((s) => s.vendors);
  const approveVendor = useAdminStore((s) => s.approveVendor);
  const rejectVendor = useAdminStore((s) => s.rejectVendor);
  const deactivateVendor = useAdminStore((s) => s.deactivateVendor);
  const reactivateVendor = useAdminStore((s) => s.reactivateVendor);

  const [selectedVendorId, setSelectedVendorId] = useState<string | null>(null);
  const [rejectTarget, setRejectTarget] = useState<VendorRecord | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [rejectError, setRejectError] = useState<string | null>(null);
  const [deactivateTarget, setDeactivateTarget] = useState<VendorRecord | null>(null);

  const selectedVendor = useMemo(
    () => vendors.find((v) => v.id === selectedVendorId) ?? null,
    [vendors, selectedVendorId]
  );

  const counts = useMemo(() => {
    return {
      all: vendors.length,
      pending: vendors.filter((v) => v.status === 'pending').length,
      approved: vendors.filter((v) => v.status === 'approved').length,
      rejected: vendors.filter((v) => v.status === 'rejected').length,
      inactive: vendors.filter((v) => v.status === 'inactive').length,
    };
  }, [vendors]);

  const filteredVendors = useMemo(() => {
    if (activeFilter === 'all') return vendors;
    return vendors.filter((v) => v.status === activeFilter);
  }, [vendors, activeFilter]);

  const handleFilterChange = useCallback(
    (next: VendorFilter) => {
      if (next === 'all') {
        router.replace('/admin/vendors', { scroll: false });
      } else {
        router.replace(`/admin/vendors?status=${next}`, { scroll: false });
      }
    },
    [router]
  );

  const handleOpenDetail = useCallback((vendorId: string) => {
    setSelectedVendorId(vendorId);
  }, []);

  const handleCloseDetail = useCallback(() => {
    setSelectedVendorId(null);
  }, []);

  const handleApprove = useCallback(
    (vendorId: string) => {
      approveVendor(vendorId);
    },
    [approveVendor]
  );

  const handleOpenRejectModal = useCallback((vendor: VendorRecord) => {
    setRejectTarget(vendor);
    setRejectReason('');
    setRejectError(null);
  }, []);

  const handleCloseRejectModal = useCallback(() => {
    setRejectTarget(null);
    setRejectReason('');
    setRejectError(null);
  }, []);

  const handleConfirmReject = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!rejectTarget) return;
      if (rejectReason.trim().length < 10) {
        setRejectError('Alasan penolakan wajib diisi minimal 10 karakter.');
        return;
      }
      const res = rejectVendor(rejectTarget.id, rejectReason);
      if (res.ok) {
        setRejectTarget(null);
        setRejectReason('');
        setRejectError(null);
      } else {
        setRejectError(res.error ?? 'Gagal menolak vendor.');
      }
    },
    [rejectTarget, rejectReason, rejectVendor]
  );

  const handleOpenDeactivateModal = useCallback((vendor: VendorRecord) => {
    setDeactivateTarget(vendor);
  }, []);

  const handleCloseDeactivateModal = useCallback(() => {
    setDeactivateTarget(null);
  }, []);

  const handleConfirmDeactivate = useCallback(() => {
    if (!deactivateTarget) return;
    deactivateVendor(deactivateTarget.id);
    setDeactivateTarget(null);
  }, [deactivateTarget, deactivateVendor]);

  const handleReactivate = useCallback(
    (vendorId: string) => {
      reactivateVendor(vendorId);
    },
    [reactivateVendor]
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-1.5">
          <Store className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
          <span>Verifikasi &amp; Kepatuhan Koperasi (F-09 / F-11 / F-12)</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
          Manajemen Vendor &amp; Pemasok
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
          Periksa kelengkapan dokumen legalitas (KTP, NIB, NPWP), setujui pengajuan baru, atau nonaktifkan pemasok.
        </p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter status vendor">
        {FILTER_TABS.map((tab) => {
          const isSelected = activeFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleFilterChange(tab.value)}
              className={cn(
                'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
                isSelected
                  ? 'bg-espresso text-white shadow-sm'
                  : 'border border-border bg-white text-text-dark hover:bg-cream/60'
              )}
            >
              <span>{tab.label}</span>
              <span
                className={cn(
                  'rounded-full px-2 py-0.5 text-[10px] font-mono',
                  isSelected ? 'bg-white/20 text-white' : 'bg-cream text-muted'
                )}
              >
                {counts[tab.value]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Desktop Table */}
      <div className="hidden md:block overflow-hidden rounded-3xl border border-border bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs" aria-label="Tabel daftar vendor Flojava">
            <thead>
              <tr className="border-b border-border/80 bg-cream/30 text-muted uppercase text-[10px] tracking-wider">
                <th scope="col" className="px-6 py-4 font-bold">Nama Usaha</th>
                <th scope="col" className="px-6 py-4 font-bold">Kota</th>
                <th scope="col" className="px-6 py-4 font-bold">Produk</th>
                <th scope="col" className="px-6 py-4 font-bold">Total Penjualan</th>
                <th scope="col" className="px-6 py-4 font-bold">Status</th>
                <th scope="col" className="px-6 py-4 text-right font-bold">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredVendors.map((vendor) => {
                const badgeCfg = STATUS_BADGE_MAP[vendor.status];
                return (
                  <tr key={vendor.id} className="hover:bg-cream/30 transition-colors">
                    <td className="px-6 py-4">
                      <div className="font-semibold text-text-dark">{vendor.businessName}</div>
                      <div className="text-[11px] text-muted">PIC: {vendor.ownerName}</div>
                    </td>
                    <td className="px-6 py-4 text-text-dark/80">{vendor.city}</td>
                    <td className="px-6 py-4 font-mono font-semibold text-text-dark">
                      {vendor.productCount}
                    </td>
                    <td className="px-6 py-4 font-mono font-bold text-primary">
                      {formatPrice(vendor.totalSales)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={badgeCfg.variant}
                        size="xs"
                        iconLeft={
                          vendor.status === 'approved' ? (
                            <ShieldCheck className="h-3 w-3" />
                          ) : undefined
                        }
                      >
                        {badgeCfg.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="inline-flex items-center justify-end gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleOpenDetail(vendor.id)}
                          leftIcon={<Eye className="h-3.5 w-3.5" />}
                        >
                          Detail
                        </Button>
                        {vendor.status === 'pending' && (
                          <>
                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleApprove(vendor.id)}
                            >
                              Setujui
                            </Button>
                            <Button
                              variant="danger"
                              size="sm"
                              onClick={() => handleOpenRejectModal(vendor)}
                            >
                              Tolak
                            </Button>
                          </>
                        )}
                        {vendor.status === 'approved' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenDeactivateModal(vendor)}
                          >
                            Nonaktifkan
                          </Button>
                        )}
                        {vendor.status === 'inactive' && (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => handleReactivate(vendor.id)}
                          >
                            Aktifkan
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Stacked Cards */}
      <div className="space-y-4 md:hidden">
        {filteredVendors.map((vendor) => {
          const badgeCfg = STATUS_BADGE_MAP[vendor.status];
          return (
            <article
              key={vendor.id}
              className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="font-serif text-lg font-bold text-primary">
                    {vendor.businessName}
                  </h2>
                  <p className="text-xs text-muted mt-0.5">PIC: {vendor.ownerName}</p>
                </div>
                <Badge
                  variant={badgeCfg.variant}
                  size="xs"
                  iconLeft={
                    vendor.status === 'approved' ? (
                      <ShieldCheck className="h-3 w-3" />
                    ) : undefined
                  }
                >
                  {badgeCfg.label}
                </Badge>
              </div>

              <div className="grid grid-cols-2 gap-3 rounded-xl bg-cream/40 p-3 text-xs">
                <div className="flex items-center gap-1.5 text-text-dark/80">
                  <MapPin className="h-3.5 w-3.5 text-caramel shrink-0" aria-hidden="true" />
                  <span className="truncate">{vendor.city}</span>
                </div>
                <div className="flex items-center gap-1.5 text-text-dark/80">
                  <Package className="h-3.5 w-3.5 text-secondary shrink-0" aria-hidden="true" />
                  <span>{vendor.productCount} produk</span>
                </div>
                <div className="col-span-2 flex justify-between border-t border-border/60 pt-2">
                  <span className="text-muted">Total Penjualan</span>
                  <span className="font-mono font-bold text-primary">
                    {formatPrice(vendor.totalSales)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleOpenDetail(vendor.id)}
                  leftIcon={<Eye className="h-3.5 w-3.5" />}
                >
                  Detail
                </Button>
                {vendor.status === 'pending' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleApprove(vendor.id)}
                    >
                      Setujui
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => handleOpenRejectModal(vendor)}
                    >
                      Tolak
                    </Button>
                  </>
                )}
                {vendor.status === 'approved' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleOpenDeactivateModal(vendor)}
                  >
                    Nonaktifkan
                  </Button>
                )}
                {vendor.status === 'inactive' && (
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleReactivate(vendor.id)}
                  >
                    Aktifkan kembali
                  </Button>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Empty state */}
      {filteredVendors.length === 0 && (
        <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center text-sm text-muted">
          Tidak ada vendor pada filter status ini.
        </div>
      )}

      {/* Vendor Detail Modal */}
      <Modal
        isOpen={selectedVendor !== null}
        onClose={handleCloseDetail}
        title={selectedVendor?.businessName}
        description={
          selectedVendor ? `${selectedVendor.ownerName} · ${selectedVendor.city}` : undefined
        }
        size="md"
      >
        {selectedVendor && (
          <div className="space-y-5 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-cream/60 p-3.5 border border-border">
              <div>
                <span className="text-muted block">Tanggal Pengajuan</span>
                <strong className="font-mono text-text-dark">
                  {formatDate(selectedVendor.submittedAt)}
                </strong>
              </div>
              <Badge
                variant={STATUS_BADGE_MAP[selectedVendor.status].variant}
                size="sm"
                iconLeft={
                  selectedVendor.status === 'approved' ? (
                    <ShieldCheck className="h-3.5 w-3.5" />
                  ) : undefined
                }
              >
                {STATUS_BADGE_MAP[selectedVendor.status].label}
              </Badge>
            </div>

            {selectedVendor.verifiedAt && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-emerald-800">
                Diverifikasi pada{' '}
                <strong className="font-mono">{formatDate(selectedVendor.verifiedAt)}</strong>
              </div>
            )}

            {selectedVendor.rejectionReason && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-rose-800 space-y-1">
                <span className="font-bold block">Alasan Penolakan:</span>
                <p>{selectedVendor.rejectionReason}</p>
              </div>
            )}

            {/* Documents Checklist */}
            <div className="space-y-2">
              <h3 className="font-bold text-primary uppercase tracking-wider text-[11px]">
                Checklist Dokumen Legalitas
              </h3>
              <ul className="divide-y divide-border/70 rounded-xl border border-border bg-white">
                {selectedVendor.documents.map((doc) => (
                  <li
                    key={doc.type}
                    className="flex items-center justify-between px-4 py-2.5"
                  >
                    <span className="font-semibold text-text-dark">Dokumen {doc.type}</span>
                    {doc.provided ? (
                      <span className="inline-flex items-center gap-1 font-bold text-emerald-700">
                        <Check className="h-4 w-4" aria-hidden="true" />
                        <span>Tersedia</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-bold text-rose-600">
                        <X className="h-4 w-4" aria-hidden="true" />
                        <span>Belum Diunggah</span>
                      </span>
                    )}
                  </li>
                ))}
              </ul>
            </div>

            {/* Contextual Actions inside Modal */}
            <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-border pt-4">
              {selectedVendor.status === 'pending' && (
                <>
                  <Button
                    variant="danger"
                    size="md"
                    onClick={() => handleOpenRejectModal(selectedVendor)}
                  >
                    Tolak
                  </Button>
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => handleApprove(selectedVendor.id)}
                  >
                    Setujui
                  </Button>
                </>
              )}

              {selectedVendor.status === 'approved' && (
                <Button
                  variant="outline"
                  size="md"
                  leftIcon={<Power className="h-4 w-4" />}
                  onClick={() => handleOpenDeactivateModal(selectedVendor)}
                >
                  Nonaktifkan
                </Button>
              )}

              {selectedVendor.status === 'inactive' && (
                <Button
                  variant="secondary"
                  size="md"
                  leftIcon={<RotateCcw className="h-4 w-4" />}
                  onClick={() => handleReactivate(selectedVendor.id)}
                >
                  Aktifkan kembali
                </Button>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Reject Reason Modal */}
      <Modal
        isOpen={rejectTarget !== null}
        onClose={handleCloseRejectModal}
        title="Tolak Pengajuan Vendor"
        description={rejectTarget ? rejectTarget.businessName : undefined}
        size="sm"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4 text-xs" noValidate>
          <div>
            <label htmlFor="reject-reason-input" className="block font-semibold text-text-dark mb-1.5">
              Alasan Penolakan (Wajib, minimal 10 karakter)
            </label>
            <textarea
              id="reject-reason-input"
              rows={3}
              value={rejectReason}
              onChange={(e) => {
                setRejectReason(e.target.value);
                if (rejectError) setRejectError(null);
              }}
              placeholder="Contoh: Dokumen NIB belum diunggah atau foto KTP tidak terbaca jelas."
              className={cn(
                'w-full rounded-xl border bg-white p-3 text-sm text-text-dark focus:outline-none focus:ring-1 resize-none',
                rejectError
                  ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                  : 'border-border focus:border-primary focus:ring-primary'
              )}
            />
            {rejectError && (
              <p className="mt-1.5 text-xs text-rose-600 font-medium">{rejectError}</p>
            )}
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button type="button" variant="outline" size="md" onClick={handleCloseRejectModal}>
              Batal
            </Button>
            <Button type="submit" variant="danger" size="md">
              Konfirmasi Tolak
            </Button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirmation Modal */}
      <Modal
        isOpen={deactivateTarget !== null}
        onClose={handleCloseDeactivateModal}
        title="Nonaktifkan Vendor"
        description={deactivateTarget ? deactivateTarget.businessName : undefined}
        size="sm"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-amber-900">
            <AlertTriangle className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
            <p className="leading-relaxed">
              Seluruh produk milik vendor ini akan <strong>disembunyikan dari marketplace</strong>,
              namun riwayat pesanan dan transaksi sebelumnya tetap disimpan untuk keperluan audit (F-12).
            </p>
          </div>

          <div className="flex justify-end gap-2 border-t border-border pt-3">
            <Button variant="outline" size="md" onClick={handleCloseDeactivateModal}>
              Batal
            </Button>
            <Button variant="danger" size="md" onClick={handleConfirmDeactivate}>
              Ya, Nonaktifkan
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function AdminVendorsPage() {
  return (
    <AdminGuard>
      <Suspense
        fallback={
          <div className="mx-auto max-w-7xl px-4 py-12 text-center text-sm text-muted">
            Memuat daftar vendor...
          </div>
        }
      >
        <AdminVendorsContent />
      </Suspense>
    </AdminGuard>
  );
}

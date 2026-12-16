'use client';

import React, { useState, useMemo, useCallback } from 'react';
import { AdminGuard } from '@/components/layout/AdminGuard';
import { useAdminStore } from '@/stores/useAdminStore';
import { Complaint, ComplaintResolution, ComplaintStatus } from '@/types/admin';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { formatPrice, formatDate } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import {
  AlertTriangle,
  CheckCircle2,
  User,
  Store,
  Package,
  Scale,
} from 'lucide-react';

const RESOLUTION_LABELS: Record<ComplaintResolution, string> = {
  'full-refund': 'Refund Penuh',
  'partial-refund': 'Refund Sebagian',
  rejected: 'Komplain Ditolak',
};

function AdminComplaintsContent() {
  const complaints = useAdminStore((s) => s.complaints);
  const resolveComplaint = useAdminStore((s) => s.resolveComplaint);

  const [activeTab, setActiveTab] = useState<ComplaintStatus>('open');
  const [targetComplaint, setTargetComplaint] = useState<Complaint | null>(null);
  const [resolution, setResolution] = useState<ComplaintResolution>('full-refund');
  const [partialAmount, setPartialAmount] = useState<string>('');
  const [adminNote, setAdminNote] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  const openCount = useMemo(
    () => complaints.filter((c) => c.status === 'open').length,
    [complaints]
  );
  const resolvedCount = useMemo(
    () => complaints.filter((c) => c.status === 'resolved').length,
    [complaints]
  );

  const filteredComplaints = useMemo(
    () => complaints.filter((c) => c.status === activeTab),
    [complaints, activeTab]
  );

  const handleOpenResolveModal = useCallback((complaint: Complaint) => {
    setTargetComplaint(complaint);
    setResolution('full-refund');
    setPartialAmount(String(Math.round(complaint.orderValue / 2)));
    setAdminNote('');
    setFormError(null);
  }, []);

  const handleCloseModal = useCallback(() => {
    setTargetComplaint(null);
    setFormError(null);
  }, []);

  const partialErrorLive = useMemo(() => {
    if (!targetComplaint || resolution !== 'partial-refund') return null;
    const num = Number(partialAmount);
    if (!partialAmount.trim() || Number.isNaN(num)) {
      return 'Masukkan nominal refund dalam angka.';
    }
    if (num <= 0) {
      return 'Nominal refund sebagian harus lebih dari Rp 0.';
    }
    if (num >= targetComplaint.orderValue) {
      return `Nominal harus lebih kecil dari nilai pesanan (${formatPrice(targetComplaint.orderValue)}). Gunakan Refund Penuh untuk 100%.`;
    }
    return null;
  }, [targetComplaint, resolution, partialAmount]);

  const handleSubmitResolution = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (!targetComplaint) return;

      if (resolution === 'partial-refund' && partialErrorLive) {
        setFormError(partialErrorLive);
        return;
      }

      const refundVal =
        resolution === 'partial-refund'
          ? Math.round(Number(partialAmount))
          : undefined;

      const res = resolveComplaint(targetComplaint.id, resolution, refundVal, adminNote);
      if (res.ok) {
        setTargetComplaint(null);
        setFormError(null);
      } else {
        setFormError(res.error ?? 'Gagal menyelesaikan komplain.');
      }
    },
    [targetComplaint, resolution, partialErrorLive, partialAmount, adminNote, resolveComplaint]
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      {/* Header */}
      <div className="border-b border-border pb-6">
        <div className="inline-flex items-center gap-2 rounded-full bg-cream border border-border px-3 py-1 text-xs font-semibold text-secondary mb-1.5">
          <Scale className="h-3.5 w-3.5 text-caramel" aria-hidden="true" />
          <span>Pusat Resolusi Sengketa &amp; Escrow (F-56 / F-57)</span>
        </div>
        <h1 className="font-serif text-3xl font-bold text-primary sm:text-4xl">
          Manajemen Komplain Pesanan
        </h1>
        <p className="mt-1 text-xs sm:text-sm text-text-dark/70">
          Tinjau laporan ketidaksesuaian kualitas atau pengiriman dari pembeli dan tentukan keputusan pengembalian dana.
        </p>
      </div>

      {/* Tabs */}
      <div className="flex gap-2" role="tablist" aria-label="Filter status komplain">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'open'}
          onClick={() => setActiveTab('open')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'open'
              ? 'bg-espresso text-white shadow-sm'
              : 'border border-border bg-white text-text-dark hover:bg-cream/60'
          )}
        >
          <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Aktif</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-mono',
              activeTab === 'open' ? 'bg-white/20 text-white' : 'bg-cream text-muted'
            )}
          >
            {openCount}
          </span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'resolved'}
          onClick={() => setActiveTab('resolved')}
          className={cn(
            'inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all',
            activeTab === 'resolved'
              ? 'bg-emerald-800 text-white shadow-sm'
              : 'border border-border bg-white text-text-dark hover:bg-emerald-50/40'
          )}
        >
          <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Selesai</span>
          <span
            className={cn(
              'rounded-full px-2 py-0.5 text-[10px] font-mono',
              activeTab === 'resolved' ? 'bg-white/20 text-white' : 'bg-cream text-muted'
            )}
          >
            {resolvedCount}
          </span>
        </button>
      </div>

      {/* Complaint Cards */}
      {filteredComplaints.length > 0 ? (
        <div className="space-y-4">
          {filteredComplaints.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border/70 pb-4">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-xs font-bold text-primary bg-cream px-2.5 py-0.5 rounded-md border border-border">
                      {item.orderNumber}
                    </span>
                    <Badge
                      variant={item.status === 'open' ? 'warning' : 'success'}
                      size="xs"
                    >
                      {item.status === 'open' ? 'Menunggu Resolusi' : 'Selesai'}
                    </Badge>
                    <span className="text-[11px] font-mono text-muted">
                      {formatDate(item.createdAt)}
                    </span>
                  </div>
                  <h2 className="mt-2 font-serif text-lg sm:text-xl font-bold text-primary flex items-center gap-2">
                    <Package className="h-4 w-4 text-caramel shrink-0" aria-hidden="true" />
                    <span>{item.productName}</span>
                  </h2>
                </div>

                <div className="text-left sm:text-right">
                  <span className="text-[10px] uppercase tracking-wider font-bold text-muted block">
                    Nilai Pesanan
                  </span>
                  <span className="font-serif text-xl font-bold text-primary">
                    {formatPrice(item.orderValue)}
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="flex items-center gap-2 rounded-xl bg-cream/40 px-3.5 py-2.5">
                  <User className="h-4 w-4 text-secondary shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-[10px] text-muted block">Pembeli</span>
                    <strong className="text-text-dark">{item.buyerName}</strong>
                  </div>
                </div>
                <div className="flex items-center gap-2 rounded-xl bg-cream/40 px-3.5 py-2.5">
                  <Store className="h-4 w-4 text-primary shrink-0" aria-hidden="true" />
                  <div>
                    <span className="text-[10px] text-muted block">Vendor</span>
                    <strong className="text-text-dark">{item.vendorName}</strong>
                  </div>
                </div>
              </div>

              <div className="rounded-xl border border-border/80 bg-[#FDFBF7] p-3.5 text-xs space-y-1">
                <span className="font-bold text-text-dark block">Alasan Komplain Pembeli:</span>
                <p className="text-text-dark/80 leading-relaxed">{item.reason}</p>
              </div>

              {item.status === 'resolved' && item.resolution && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-3.5 text-xs space-y-1.5 text-emerald-950">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-bold">
                      Keputusan: {RESOLUTION_LABELS[item.resolution]}
                    </span>
                    <span className="font-mono font-bold">
                      Dana Dikembalikan: {formatPrice(item.refundAmount ?? 0)}
                    </span>
                  </div>
                  {item.adminNote && (
                    <p className="text-emerald-900/80">Catatan Admin: {item.adminNote}</p>
                  )}
                  {item.resolvedAt && (
                    <span className="text-[10px] font-mono text-emerald-800/80 block">
                      Diselesaikan: {formatDate(item.resolvedAt)}
                    </span>
                  )}
                </div>
              )}

              {item.status === 'open' && (
                <div className="flex justify-end pt-1">
                  <Button
                    variant="primary"
                    size="md"
                    onClick={() => handleOpenResolveModal(item)}
                  >
                    Selesaikan
                  </Button>
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-dashed border-border bg-white p-12 text-center text-sm text-muted">
          Tidak ada komplain pada tab ini.
        </div>
      )}

      {/* Resolve Complaint Modal */}
      <Modal
        isOpen={targetComplaint !== null}
        onClose={handleCloseModal}
        title="Selesaikan Komplain Pesanan"
        description={
          targetComplaint
            ? `${targetComplaint.orderNumber} · Nilai Pesanan ${formatPrice(targetComplaint.orderValue)}`
            : undefined
        }
        size="md"
      >
        {targetComplaint && (
          <form onSubmit={handleSubmitResolution} className="space-y-5 text-xs" noValidate>
            {formError && (
              <div className="rounded-xl border border-rose-200 bg-rose-50 p-3 text-rose-700 font-medium">
                {formError}
              </div>
            )}

            <div className="space-y-2.5">
              <span className="font-bold text-text-dark block">Pilih Keputusan Resolusi</span>

              {/* Option 1: Full Refund */}
              <label
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors',
                  resolution === 'full-refund'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-white hover:bg-cream/40'
                )}
              >
                <input
                  type="radio"
                  name="complaintResolution"
                  checked={resolution === 'full-refund'}
                  onChange={() => {
                    setResolution('full-refund');
                    setFormError(null);
                  }}
                  className="mt-0.5 h-4 w-4 accent-primary"
                />
                <div>
                  <span className="font-bold text-text-dark block">
                    Refund Penuh ({formatPrice(targetComplaint.orderValue)})
                  </span>
                  <span className="text-muted">
                    Seluruh dana escrow dikembalikan ke pembeli.
                  </span>
                </div>
              </label>

              {/* Option 2: Partial Refund */}
              <div
                className={cn(
                  'rounded-xl border p-3.5 transition-colors space-y-3',
                  resolution === 'partial-refund'
                    ? 'border-primary bg-primary/5 ring-1 ring-primary'
                    : 'border-border bg-white hover:bg-cream/40'
                )}
              >
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="radio"
                    name="complaintResolution"
                    checked={resolution === 'partial-refund'}
                    onChange={() => {
                      setResolution('partial-refund');
                      setFormError(null);
                    }}
                    className="mt-0.5 h-4 w-4 accent-primary"
                  />
                  <div>
                    <span className="font-bold text-text-dark block">Refund Sebagian</span>
                    <span className="text-muted">
                      Kembalikan sebagian dana kompensasi (antara Rp 1 dan {formatPrice(targetComplaint.orderValue - 1)}).
                    </span>
                  </div>
                </label>

                {resolution === 'partial-refund' && (
                  <div className="pl-7 space-y-1.5">
                    <label
                      htmlFor="partial-refund-input"
                      className="block font-semibold text-primary"
                    >
                      Nominal Refund Sebagian (IDR)
                    </label>
                    <input
                      id="partial-refund-input"
                      type="number"
                      min={1}
                      max={targetComplaint.orderValue - 1}
                      value={partialAmount}
                      onChange={(e) => {
                        setPartialAmount(e.target.value);
                        if (formError) setFormError(null);
                      }}
                      className={cn(
                        'w-full rounded-xl border bg-white px-3.5 py-2 text-sm font-mono font-bold text-primary focus:outline-none focus:ring-1',
                        partialErrorLive
                          ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500'
                          : 'border-border focus:border-primary focus:ring-primary'
                      )}
                    />
                    {partialErrorLive && (
                      <p className="text-[11px] text-rose-600 font-medium">{partialErrorLive}</p>
                    )}
                  </div>
                )}
              </div>

              {/* Option 3: Rejected */}
              <label
                className={cn(
                  'flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition-colors',
                  resolution === 'rejected'
                    ? 'border-rose-400 bg-rose-50/50 ring-1 ring-rose-400'
                    : 'border-border bg-white hover:bg-cream/40'
                )}
              >
                <input
                  type="radio"
                  name="complaintResolution"
                  checked={resolution === 'rejected'}
                  onChange={() => {
                    setResolution('rejected');
                    setFormError(null);
                  }}
                  className="mt-0.5 h-4 w-4 accent-rose-600"
                />
                <div>
                  <span className="font-bold text-rose-900 block">Tolak Komplain</span>
                  <span className="text-rose-800/75">
                    Dana tetap diteruskan kepada vendor tanpa pengembalian dana.
                  </span>
                </div>
              </label>
            </div>

            {/* Admin Note */}
            <div>
              <label htmlFor="admin-note-input" className="block font-semibold text-text-dark mb-1">
                Catatan Admin (Opsional)
              </label>
              <textarea
                id="admin-note-input"
                rows={2}
                value={adminNote}
                onChange={(e) => setAdminNote(e.target.value)}
                placeholder="Tambahkan ringkasan hasil mediasi atau bukti pemeriksaan..."
                className="w-full rounded-xl border border-border bg-white p-3 text-sm text-text-dark focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary resize-none"
              />
            </div>

            <div className="flex justify-end gap-2 border-t border-border pt-3">
              <Button type="button" variant="outline" size="md" onClick={handleCloseModal}>
                Batal
              </Button>
              <Button type="submit" variant="primary" size="md">
                Simpan Keputusan
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

export default function AdminComplaintsPage() {
  return (
    <AdminGuard>
      <AdminComplaintsContent />
    </AdminGuard>
  );
}

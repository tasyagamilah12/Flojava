import React from 'react';
import { RFQ } from '@/types/rfq';
import { formatDate } from '@/utils/formatters';
import { CheckCircle2, Clock, RefreshCw, FileText, XCircle } from 'lucide-react';
import { cn } from '@/utils/cn';

export interface RFQTimelineProps {
  rfq: RFQ;
  className?: string;
}

interface TimelineStep {
  title: string;
  description: string;
  timestamp?: string;
  status: 'completed' | 'current' | 'upcoming' | 'rejected';
  icon: React.ComponentType<{ className?: string }>;
}

export function RFQTimeline({ rfq, className }: RFQTimelineProps) {
  const steps: TimelineStep[] = [
    {
      title: 'RFQ Dikirim oleh Pembeli',
      description: `Penawaran diajukan sebesar ${rfq.requestedKg} kg dengan harga Rp ${rfq.offeredPricePerKg.toLocaleString('id-ID')}/kg.`,
      timestamp: formatDate(rfq.requestedAt),
      status: 'completed',
      icon: CheckCircle2,
    },
  ];

  // If rejected
  if (rfq.status === 'rejected') {
    steps.push({
      title: 'Penawaran Ditolak',
      description: 'Penjual atau pembeli telah menolak penawaran negosiasi ini.',
      timestamp: formatDate(rfq.updatedAt),
      status: 'rejected',
      icon: XCircle,
    });
  } else {
    // Counter step
    if (rfq.status === 'counter') {
      steps.push({
        title: 'Penjual Memberikan Counter-Offer',
        description: `Penjual mengusulkan harga tandingan sebesar Rp ${rfq.counterPricePerKg?.toLocaleString('id-ID')}/kg. Menunggu konfirmasi Anda.`,
        timestamp: formatDate(rfq.updatedAt),
        status: 'current',
        icon: RefreshCw,
      });
      steps.push({
        title: 'Kesepakatan Harga',
        description: 'Persetujuan akhir sebelum penerbitan kontrak dagang resmi.',
        status: 'upcoming',
        icon: CheckCircle2,
      });
      steps.push({
        title: 'Penerbitan Kontrak & Escrow',
        description: 'Pembuatan dokumen kontrak digital dan pembayaran escrow Flojava.',
        status: 'upcoming',
        icon: FileText,
      });
    } else if (rfq.status === 'pending') {
      steps.push({
        title: 'Tinjauan Penjual (Pending)',
        description: 'Koperasi penjual sedang mempelajari permintaan kuantitas dan harga.',
        status: 'current',
        icon: Clock,
      });
      steps.push({
        title: 'Kesepakatan / Counter-Offer',
        description: 'Tanggapan persetujuan atau negosiasi ulang dari penjual.',
        status: 'upcoming',
        icon: RefreshCw,
      });
      steps.push({
        title: 'Kontrak Dagang & Pembayaran',
        description: 'Penerbitan kontrak legal dan setoran rekening bersama.',
        status: 'upcoming',
        icon: FileText,
      });
    } else if (rfq.status === 'accepted') {
      if (rfq.counterPricePerKg) {
        steps.push({
          title: 'Penjual Memberikan Counter-Offer',
          description: `Harga tandingan diajukan Rp ${rfq.counterPricePerKg.toLocaleString('id-ID')}/kg.`,
          timestamp: formatDate(rfq.updatedAt),
          status: 'completed',
          icon: CheckCircle2,
        });
      }
      steps.push({
        title: 'Harga Disepakati',
        description: `Kedua belah pihak sepakat pada harga final Rp ${(rfq.finalPricePerKg ?? rfq.offeredPricePerKg).toLocaleString('id-ID')}/kg.`,
        timestamp: formatDate(rfq.updatedAt),
        status: 'completed',
        icon: CheckCircle2,
      });
      steps.push({
        title: 'Penerbitan Kontrak & Escrow',
        description: 'Klik tombol di atas untuk membuka dokumen kontrak dan simulasi pembayaran.',
        status: 'current',
        icon: FileText,
      });
    } else if (rfq.status === 'contract') {
      if (rfq.counterPricePerKg) {
        steps.push({
          title: 'Penjual Memberikan Counter-Offer',
          description: `Harga tandingan diajukan Rp ${rfq.counterPricePerKg.toLocaleString('id-ID')}/kg.`,
          status: 'completed',
          icon: CheckCircle2,
        });
      }
      steps.push({
        title: 'Harga Disepakati',
        description: `Harga final Rp ${(rfq.finalPricePerKg ?? rfq.offeredPricePerKg).toLocaleString('id-ID')}/kg.`,
        status: 'completed',
        icon: CheckCircle2,
      });
      steps.push({
        title: 'Dokumen Kontrak Diterbitkan',
        description: `Kontrak dagang resmi No. FLJ-2026-${rfq.id.toUpperCase()} aktif dan siap dilunasi.`,
        timestamp: formatDate(rfq.updatedAt),
        status: 'completed',
        icon: FileText,
      });
    }
  }

  return (
    <div className={cn('rounded-2xl border border-border bg-white p-6 shadow-sm', className)}>
      <h3 className="font-serif text-lg font-bold text-primary mb-6">
        Riwayat &amp; Jejak Waktu Negosiasi
      </h3>

      <div className="relative pl-6 space-y-8 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-border">
        {steps.map((step, idx) => {
          const Icon = step.icon;
          return (
            <div key={idx} className="relative flex items-start gap-4">
              {/* Dot Icon Indicator */}
              <div
                className={cn(
                  'absolute -left-6 mt-0.5 flex h-5 w-5 items-center justify-center rounded-full ring-4 ring-white',
                  step.status === 'completed'
                    ? 'bg-emerald-600 text-white'
                    : step.status === 'current'
                    ? 'bg-caramel text-white animate-pulse'
                    : step.status === 'rejected'
                    ? 'bg-rose-600 text-white'
                    : 'bg-zinc-200 text-zinc-400'
                )}
                aria-hidden="true"
              >
                <Icon className="h-3 w-3" />
              </div>

              {/* Text content */}
              <div className="flex-1">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h4
                    className={cn(
                      'text-sm font-bold',
                      step.status === 'completed'
                        ? 'text-primary'
                        : step.status === 'current'
                        ? 'text-caramel'
                        : step.status === 'rejected'
                        ? 'text-rose-700'
                        : 'text-muted'
                    )}
                  >
                    {step.title}
                  </h4>
                  {step.timestamp && (
                    <span className="text-[11px] font-mono text-muted">{step.timestamp}</span>
                  )}
                </div>
                <p className="mt-1 text-xs text-text-dark/70 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

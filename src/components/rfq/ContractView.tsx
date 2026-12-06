'use client';

import React, { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { RFQ } from '@/types/rfq';
import { formatPrice, formatWeight } from '@/utils/formatters';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import {
  ShieldCheck,
  Download,
  CreditCard,
  Building2,
  QrCode,
  CheckCircle2,
  Check,
  Truck,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/utils/cn';

export interface ContractViewProps {
  rfq: RFQ;
  className?: string;
}

export function ContractView({ rfq, className }: ContractViewProps) {
  const router = useRouter();

  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [successModalOpen, setSuccessModalOpen] = useState(false);
  const [selectedMethod, setSelectedMethod] = useState<'bank' | 'va' | 'qris'>('va');
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const finalPrice = rfq.finalPricePerKg ?? rfq.counterPricePerKg ?? rfq.offeredPricePerKg;
  const totalAmount = rfq.requestedKg * finalPrice;
  const contractNumber = `FLJ-2026-${rfq.id.replace('rfq-', '').toUpperCase()}`;

  const handleDownloadPDF = useCallback(() => {
    setToastMsg(`Dokumen Kontrak ${contractNumber}.pdf berhasil diunduh!`);
    setTimeout(() => setToastMsg(null), 3500);
  }, [contractNumber]);

  const handleProcessPayment = useCallback(() => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      setPaymentModalOpen(false);
      setSuccessModalOpen(true);
    }, 900);
  }, []);

  return (
    <div className={cn('space-y-6', className)}>
      {/* Toast Feedback */}
      {toastMsg && (
        <div className="fixed top-20 right-6 z-50 flex items-center gap-2 rounded-2xl bg-emerald-800 px-5 py-3 text-white shadow-2xl animate-in slide-in-from-top-4">
          <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
          <span className="text-sm font-semibold">{toastMsg}</span>
        </div>
      )}

      {/* Main Digital Contract Container */}
      <div className="relative overflow-hidden rounded-3xl border-2 border-primary/20 bg-white p-6 sm:p-10 shadow-2xl">
        {/* Subtle Watermark Badge */}
        <div className="absolute right-6 top-6 opacity-10 pointer-events-none select-none">
          <ShieldCheck className="h-36 w-36 text-primary" aria-hidden="true" />
        </div>

        {/* Contract Header */}
        <div className="text-center border-b border-border pb-6">
          <span className="font-serif text-3xl font-bold tracking-widest text-primary block">
            FLOJAVA
          </span>
          <span className="text-xs uppercase tracking-widest text-muted font-mono block mt-1">
            Platform Perdagangan Komoditas Pertanian Digital Indonesia
          </span>
          <h2 className="mt-3 font-serif text-xl sm:text-2xl font-bold text-text-dark">
            SURAT PERJANJIAN &amp; KONTRAK PERDAGANGAN B2B
          </h2>
          <div className="inline-block mt-2 rounded-full bg-cream border border-border px-3 py-1 font-mono text-xs font-semibold text-secondary">
            No. {contractNumber}
          </div>
        </div>

        {/* Parties Box */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-6 rounded-2xl border border-border bg-[#FDFBF7] p-5 text-xs">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1">
              PIHAK PERTAMA (PEMBELI / ROASTERY)
            </span>
            <div className="text-sm font-bold text-primary">{rfq.buyerName}</div>
            <div className="text-text-dark/70 mt-0.5">NPWP &amp; Legalitas Usaha Terverifikasi Flojava</div>
          </div>

          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-muted block mb-1">
              PIHAK KEDUA (PENJUAL / KOPERASI TANI)
            </span>
            <div className="text-sm font-bold text-primary">{rfq.sellerName}</div>
            <div className="text-text-dark/70 mt-0.5">Sertifikasi Lahan &amp; Asal Kebun Terverifikasi</div>
          </div>
        </div>

        {/* Transaction Specification Table */}
        <div className="mt-8">
          <h3 className="text-xs font-bold uppercase tracking-wider text-secondary mb-3">
            DETAIL KESEPAKATAN TRANSAKSI
          </h3>
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-left text-xs" aria-label="Rincian kontrak perdagangan">
              <tbody>
                <tr className="border-b border-border/80 bg-cream/30">
                  <td className="px-4 py-3 font-semibold text-muted w-1/3">Komoditas Barang</td>
                  <td className="px-4 py-3 font-bold text-primary">{rfq.productName}</td>
                </tr>
                <tr className="border-b border-border/80">
                  <td className="px-4 py-3 font-semibold text-muted">Volume Dipesan</td>
                  <td className="px-4 py-3 font-mono font-bold text-text-dark">
                    {formatWeight(rfq.requestedKg)}
                  </td>
                </tr>
                <tr className="border-b border-border/80 bg-cream/30">
                  <td className="px-4 py-3 font-semibold text-muted">Harga Sepakat / kg</td>
                  <td className="px-4 py-3 font-mono font-bold text-primary">
                    {formatPrice(finalPrice)}
                  </td>
                </tr>
                <tr className="border-b border-border/80">
                  <td className="px-4 py-3 font-semibold text-muted">Uji Sampel</td>
                  <td className="px-4 py-3 text-text-dark">
                    {rfq.sampleRequested ? 'Ya (Batch 1 kg disertakan)' : 'Tanpa sampel pra-kirim'}
                  </td>
                </tr>
                <tr className="bg-primary/5">
                  <td className="px-4 py-3.5 font-bold text-primary text-sm">TOTAL NILAI KONTRAK</td>
                  <td className="px-4 py-3.5 font-serif text-2xl font-bold text-primary">
                    {formatPrice(totalAmount)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Escrow Clause Info */}
        <div className="mt-6 rounded-2xl border border-caramel/30 bg-caramel/5 p-4 text-xs">
          <div className="flex items-center gap-2 font-serif font-bold text-primary text-sm mb-1">
            <ShieldCheck className="h-4 w-4 text-caramel" aria-hidden="true" />
            <span>Ketentuan Perlindungan Rekening Bersama (Escrow)</span>
          </div>
          <p className="text-text-dark/80 leading-relaxed">
            Dana sebesar <strong>{formatPrice(totalAmount)}</strong> akan ditahan secara aman di sistem rekening
            bersama Flojava. Pembayaran baru akan diteruskan ke rekening koperasi penjual setelah barang tiba,
            ditimbang, dan lolos uji mutu kadar air oleh pihak pembeli dalam kurun waktu 48 jam.
          </p>
        </div>

        {/* Shipping Terms */}
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-white p-3.5 text-xs text-text-dark/80">
          <Truck className="h-5 w-5 text-secondary shrink-0" aria-hidden="true" />
          <div>
            <span className="font-semibold text-text-dark block">
              Logistik: Kargo Darat &amp; Pelayaran Antar-Pulau (7–14 hari kerja)
            </span>
            <span className="text-[11px] text-muted">
              Lengkap dengan resi pelacakan container, asuransi muatan, dan kemasan kedap GrainPro.
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 border-t border-border pt-6">
          <Button
            type="button"
            variant="outline"
            size="lg"
            onClick={handleDownloadPDF}
            leftIcon={<Download className="h-4 w-4" />}
          >
            Unduh Kontrak PDF
          </Button>

          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setPaymentModalOpen(true)}
            rightIcon={<CreditCard className="h-4 w-4" />}
            className="px-8 shadow-xl hover:shadow-2xl"
          >
            <span>Konfirmasi &amp; Bayar ({formatPrice(totalAmount)})</span>
          </Button>
        </div>
      </div>

      {/* Payment Selection Modal */}
      <Modal
        isOpen={paymentModalOpen}
        onClose={() => setPaymentModalOpen(false)}
        title="Pembayaran Escrow Aman Flojava"
        description="Pilih kanal pembayaran untuk mendanai rekening bersama pesanan ini."
        size="md"
      >
        <div className="space-y-4">
          <div className="rounded-xl bg-cream p-3 text-xs flex justify-between items-center">
            <span className="text-text-dark/80">Total Tagihan:</span>
            <span className="font-serif text-xl font-bold text-primary">
              {formatPrice(totalAmount)}
            </span>
          </div>

          <div className="space-y-2">
            {/* 1. Virtual Account */}
            <label
              className={cn(
                'flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all',
                selectedMethod === 'va'
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border bg-white hover:bg-cream/40'
              )}
            >
              <div className="flex items-center gap-3">
                <Building2 className="h-5 w-5 text-primary" aria-hidden="true" />
                <div className="text-xs">
                  <span className="font-bold text-text-dark block">Virtual Account Otomatis</span>
                  <span className="text-muted text-[11px]">BCA, BRI, Mandiri, BNI (Verifikasi Real-time)</span>
                </div>
              </div>
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'va'}
                onChange={() => setSelectedMethod('va')}
                className="h-4 w-4 text-primary focus:ring-primary accent-primary"
              />
            </label>

            {/* 2. Transfer Bank */}
            <label
              className={cn(
                'flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all',
                selectedMethod === 'bank'
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border bg-white hover:bg-cream/40'
              )}
            >
              <div className="flex items-center gap-3">
                <CreditCard className="h-5 w-5 text-secondary" aria-hidden="true" />
                <div className="text-xs">
                  <span className="font-bold text-text-dark block">Transfer Bank Manual</span>
                  <span className="text-muted text-[11px]">Konfirmasi manual via bukti transfer</span>
                </div>
              </div>
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'bank'}
                onChange={() => setSelectedMethod('bank')}
                className="h-4 w-4 text-primary focus:ring-primary accent-primary"
              />
            </label>

            {/* 3. QRIS */}
            <label
              className={cn(
                'flex items-center justify-between rounded-xl border p-3.5 cursor-pointer transition-all',
                selectedMethod === 'qris'
                  ? 'border-primary bg-primary/5 ring-1 ring-primary'
                  : 'border-border bg-white hover:bg-cream/40'
              )}
            >
              <div className="flex items-center gap-3">
                <QrCode className="h-5 w-5 text-caramel" aria-hidden="true" />
                <div className="text-xs">
                  <span className="font-bold text-text-dark block">QRIS Nasional</span>
                  <span className="text-muted text-[11px]">BCA, GoPay, OVO, Dana, LinkAja</span>
                </div>
              </div>
              <input
                type="radio"
                name="paymentMethod"
                checked={selectedMethod === 'qris'}
                onChange={() => setSelectedMethod('qris')}
                className="h-4 w-4 text-primary focus:ring-primary accent-primary"
              />
            </label>
          </div>

          <div className="pt-4 flex items-center justify-end gap-3 border-t border-border">
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={() => setPaymentModalOpen(false)}
            >
              Batal
            </Button>

            <Button
              type="button"
              variant="primary"
              size="md"
              isLoading={isProcessingPayment}
              onClick={handleProcessPayment}
              className="px-6"
            >
              Bayar {formatPrice(totalAmount)}
            </Button>
          </div>
        </div>
      </Modal>

      {/* SUCCESS MODAL (Transaksi Berhasil) */}
      <Modal
        isOpen={successModalOpen}
        onClose={() => setSuccessModalOpen(false)}
        size="md"
      >
        <div className="text-center py-4 space-y-4">
          {/* Animated checkmark circle */}
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 ring-8 ring-emerald-50 animate-bounce">
            <Check className="h-10 w-10 stroke-[3]" aria-hidden="true" />
          </div>

          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Escrow Terproteksi</span>
            </div>
            <h3 className="font-serif text-3xl font-bold text-primary">
              🎉 Transaksi Berhasil!
            </h3>
            <p className="text-xs text-text-dark/70 max-w-sm mx-auto">
              Dana Anda telah diamankan di rekening escrow Flojava. Koperasi penjual telah diberitahu untuk
              menyiapkan pengemasan dan logistik kargo komoditas.
            </p>
          </div>

          {/* Order Summary Receipt Box */}
          <div className="rounded-2xl border border-border bg-cream/50 p-4 text-left text-xs space-y-2">
            <div className="flex justify-between border-b border-border/60 pb-1.5 font-mono text-[11px] text-muted">
              <span>NO. KONTRAK</span>
              <span className="font-bold text-text-dark">{contractNumber}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Komoditas:</span>
              <span className="font-semibold text-primary">{rfq.productName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Kuantitas:</span>
              <span className="font-mono font-semibold">{formatWeight(rfq.requestedKg)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted">Harga Satuan:</span>
              <span className="font-mono font-semibold">{formatPrice(finalPrice)}/kg</span>
            </div>
            <div className="flex justify-between pt-2 border-t border-border/60 font-bold">
              <span>Total Pelunasan:</span>
              <span className="font-serif text-base text-primary">{formatPrice(totalAmount)}</span>
            </div>
          </div>

          <div className="pt-3">
            <Button
              type="button"
              variant="primary"
              size="lg"
              fullWidth
              onClick={() => {
                setSuccessModalOpen(false);
                router.push('/marketplace');
              }}
            >
              Lihat Status Pesanan di Marketplace
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

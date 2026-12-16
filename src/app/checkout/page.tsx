'use client';

import React, { useEffect, useState, useMemo, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useProductStore } from '@/stores/useProductStore';
import { useReservationStore, FailedReserveLine } from '@/stores/useReservationStore';
import { useCartStore } from '@/stores/useCartStore';
import { useClockStore, getNow } from '@/stores/useClockStore';
import { formatPrice } from '@/utils/formatters';
import { cn } from '@/utils/cn';
import {
    Clock,
    AlertTriangle,
    CheckCircle2,
    ShieldCheck,
    ArrowLeft,
    CreditCard,
    Trash2,
    Tag,
    Sparkles,
} from 'lucide-react';

const CHECKOUT_REF_ID = 'checkout-demo-session';
const BUYER_OWNER_ID = 'current-buyer';

const VALID_COUPONS: Record<string, { label: string; type: 'percent' | 'fixed'; value: number }> = {
    FLOJAVA10: { label: 'Diskon 10% Pengguna Baru', type: 'percent', value: 10 },
    GEMASTIK20: { label: 'Promo Spesial GEMASTIK 20%', type: 'percent', value: 20 },
    KOPIHEMAT: { label: 'Potongan Langsung Rp 15.000', type: 'fixed', value: 15000 },
};

export default function CheckoutPage() {
    const router = useRouter();
    const products = useProductStore((s) => s.products);
    const { reservations, reserveItems, release, confirm, sweep } = useReservationStore();
    const { items: cartItems, addItem, updateQty, removeItem, clearCart } = useCartStore();
    const offsetMs = useClockStore((s) => s.offsetMs);

    // Jika keranjang masih kosong saat dibuka langsung dari /demo, isi otomatis 2 unit produk ritel pertama
    const initializedRef = useRef(false);
    useEffect(() => {
        if (initializedRef.current) return;
        initializedRef.current = true;
        if (cartItems.length === 0) {
            const sampleRetail = products.find((p) => p.listingType === 'b2c-retail' && p.variants?.length);
            if (sampleRetail?.variants?.[0]) {
                addItem(sampleRetail.id, sampleRetail.variants[0].id, 2);
            }
        }
    }, [cartItems.length, products, addItem]);

    const [failedLines, setFailedLines] = useState<FailedReserveLine[]>([]);
    const [nowTick, setNowTick] = useState<number>(() => getNow());
    const [isExpiredModalOpen, setIsExpiredModalOpen] = useState(false);
    const [isSuccessModalOpen, setIsSuccessModalOpen] = useState(false);
    const [ariaAnnouncement, setAriaAnnouncement] = useState('');
    const announcedMarks = useRef<Set<string>>(new Set());

    // State Phase 5E: Kode Kupon
    const [couponInput, setCouponInput] = useState('');
    const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);
    const [couponError, setCouponError] = useState<string | null>(null);

    // Kunci stok saat item keranjang tersedia atau berubah
    useEffect(() => {
        if (cartItems.length === 0 || isSuccessModalOpen) return;
        const result = reserveItems(cartItems, BUYER_OWNER_ID, CHECKOUT_REF_ID);
        if (!result.ok) {
            setFailedLines(result.failed);
        } else {
            setFailedLines([]);
        }
    }, [cartItems, reserveItems, isSuccessModalOpen]);

    // Ticker setiap detik mengikuti getNow() + offsetMs
    useEffect(() => {
        const interval = setInterval(() => {
            setNowTick(getNow());
        }, 1000);
        return () => clearInterval(interval);
    }, [offsetMs]);

    const activeHold = useMemo(
        () =>
            reservations.find(
                (r) =>
                    r.refId === CHECKOUT_REF_ID &&
                    r.ownerId === BUYER_OWNER_ID &&
                    r.status === 'active'
            ),
        [reservations]
    );

    const remainingMs = activeHold ? Math.max(0, activeHold.expiresAt - nowTick) : 0;
    const totalSeconds = Math.floor(remainingMs / 1000);
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    const formattedCountdown = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

    useEffect(() => {
        if (!activeHold || isSuccessModalOpen) return;

        if (remainingMs === 0) {
            if (!announcedMarks.current.has('expired')) {
                announcedMarks.current.add('expired');
                setAriaAnnouncement('Waktu reservasi habis, stok dilepas kembali.');
            }
            sweep();
            setIsExpiredModalOpen(true);
            return;
        }

        if (totalSeconds === 300 && !announcedMarks.current.has('5m')) {
            announcedMarks.current.add('5m');
            setAriaAnnouncement('Sisa waktu pembayaran 5 menit.');
        }
        if (totalSeconds === 60 && !announcedMarks.current.has('1m')) {
            announcedMarks.current.add('1m');
            setAriaAnnouncement('Perhatian, sisa waktu pembayaran 1 menit.');
        }
    }, [activeHold, remainingMs, totalSeconds, sweep, isSuccessModalOpen]);

    const handleApplyCoupon = () => {
        const code = couponInput.trim().toUpperCase();
        if (!code) return;
        if (VALID_COUPONS[code]) {
            setAppliedCoupon(code);
            setCouponError(null);
        } else {
            setAppliedCoupon(null);
            setCouponError('Kode kupon tidak valid. Coba: FLOJAVA10, GEMASTIK20, atau KOPIHEMAT.');
        }
    };

    const handleCancelCheckout = () => {
        release(CHECKOUT_REF_ID);
        router.push('/marketplace');
    };

    const handleConfirmPayment = () => {
        const res = confirm(CHECKOUT_REF_ID);
        if (res.ok) {
            clearCart();
            setIsSuccessModalOpen(true);
        } else {
            setIsExpiredModalOpen(true);
        }
    };

    const detailedItems = cartItems.map((item) => {
        const product = products.find((p) => p.id === item.productId);
        const variant = product?.variants?.find((v) => v.id === item.variantId);
        const basePrice = variant?.price ?? product?.price ?? 0;
        // Dynamic Pricing: diskon 5% otomatis jika beli >= 5 unit per varian
        const isBulkDiscount = item.quantity >= 5;
        const unitPrice = isBulkDiscount ? Math.round(basePrice * 0.95) : basePrice;

        return {
            ...item,
            productName: product?.name ?? 'Produk Kopi',
            variantLabel: variant ? `${variant.size}${variant.unit}` : '',
            basePrice,
            unitPrice,
            isBulkDiscount,
        };
    });

    const subtotal = detailedItems.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0);

    const couponDiscount = useMemo(() => {
        if (!appliedCoupon || !VALID_COUPONS[appliedCoupon]) return 0;
        const c = VALID_COUPONS[appliedCoupon];
        if (c.type === 'percent') return Math.round((subtotal * c.value) / 100);
        return Math.min(subtotal, c.value);
    }, [appliedCoupon, subtotal]);

    const grandTotal = Math.max(0, subtotal - couponDiscount);

    const isAmber = remainingMs > 0 && remainingMs < 3 * 60 * 1000;
    const isRed = remainingMs > 0 && remainingMs < 60 * 1000;

    return (
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 space-y-6">
            <span className="sr-only" aria-live="polite">
                {ariaAnnouncement}
            </span>

            {/* Sticky Countdown Banner */}
            {activeHold && !isSuccessModalOpen && (
                <div
                    className={cn(
                        'sticky top-20 z-30 flex items-center justify-between rounded-2xl border px-5 py-3.5 shadow-md transition-colors',
                        isRed
                            ? 'border-red-300 bg-red-50 text-red-900'
                            : isAmber
                                ? 'border-amber-300 bg-amber-50 text-amber-900'
                                : 'border-emerald-300 bg-emerald-50 text-emerald-900'
                    )}
                >
                    <div className="flex items-center gap-2.5 text-sm font-semibold">
                        <Clock className="h-4 w-4 shrink-0" />
                        <span>Stok ditahan khusus untuk Anda — selesaikan pembayaran sebelum waktu habis</span>
                    </div>
                    <span className="font-mono text-lg font-bold tracking-wider">
                        {formattedCountdown}
                    </span>
                </div>
            )}

            {/* Header */}
            <div className="flex items-center justify-between">
                <button
                    type="button"
                    onClick={handleCancelCheckout}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-primary"
                >
                    <ArrowLeft className="h-4 w-4" /> Batal &amp; Lepas Stok
                </button>
                <h1 className="font-serif text-2xl font-bold text-primary">Checkout Ritel B2C</h1>
            </div>

            {/* Alert Jika Stok Ditahan Pembeli Lain */}
            {failedLines.length > 0 && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5 space-y-3">
                    <div className="flex items-center gap-2 text-red-800 font-bold text-sm">
                        <AlertTriangle className="h-4 w-4" />
                        <span>Sebagian stok sedang ditahan pembeli lain!</span>
                    </div>
                    {failedLines.map((f) => {
                        const prod = products.find((p) => p.id === f.productId);
                        const variant = prod?.variants?.find((v) => v.id === f.variantId);
                        return (
                            <div
                                key={`${f.productId}-${f.variantId}`}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 border border-red-100 text-xs"
                            >
                                <span className="font-semibold text-text-dark">
                                    Stok {prod?.shortName} ({variant?.size}{variant?.unit}) tinggal{' '}
                                    <strong className="text-red-600">{f.available}</strong> unit.
                                </span>
                                <div className="flex items-center gap-2">
                                    {f.available > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => updateQty(f.productId, f.variantId ?? '', f.available)}
                                            className="rounded-lg bg-primary px-3 py-1.5 font-bold text-white hover:bg-[#152e22]"
                                        >
                                            Sesuaikan ke {f.available}
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => removeItem(f.productId, f.variantId ?? '')}
                                        className="inline-flex items-center gap-1 rounded-lg border border-red-200 px-3 py-1.5 font-semibold text-red-700 hover:bg-red-50"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" /> Hapus item
                                    </button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Ringkasan Pesanan */}
            <div className="rounded-3xl border border-border bg-white p-6 shadow-sm space-y-5">
                <div className="flex items-center justify-between border-b border-border pb-3">
                    <h2 className="font-serif text-lg font-bold text-primary">Ringkasan Pesanan</h2>
                    <span className="inline-flex items-center gap-1 rounded-full bg-cream px-2.5 py-1 text-[10px] font-bold text-secondary">
                        <Sparkles className="h-3 w-3 text-caramel" /> Beli &ge; 5 unit diskon otomatis 5%
                    </span>
                </div>

                {detailedItems.length === 0 ? (
                    <p className="text-sm text-muted py-6 text-center">Keranjang kosong.</p>
                ) : (
                    <div className="space-y-3">
                        {detailedItems.map((item) => (
                            <div
                                key={`${item.productId}-${item.variantId}`}
                                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-cream/50 p-4 border border-border/60"
                            >
                                <div>
                                    <p className="font-bold text-sm text-primary">{item.productName}</p>
                                    <p className="text-xs text-muted">
                                        Kemasan {item.variantLabel} &bull; {formatPrice(item.unitPrice)} / unit
                                        {item.isBulkDiscount && (
                                            <span className="ml-1.5 rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                                                Hemat 5%
                                            </span>
                                        )}
                                    </p>
                                </div>

                                <div className="flex items-center gap-3">
                                    <div className="flex items-center rounded-lg border border-border bg-white">
                                        <button
                                            type="button"
                                            onClick={() => updateQty(item.productId, item.variantId, item.quantity - 1)}
                                            className="px-2.5 py-1 text-xs font-bold text-primary hover:bg-cream"
                                        >
                                            -
                                        </button>
                                        <span className="px-2 font-mono text-xs font-bold">{item.quantity}</span>
                                        <button
                                            type="button"
                                            onClick={() => updateQty(item.productId, item.variantId, item.quantity + 1)}
                                            className="px-2.5 py-1 text-xs font-bold text-primary hover:bg-cream"
                                        >
                                            +
                                        </button>
                                    </div>

                                    <p className="font-mono font-bold text-sm text-primary min-w-[6rem] text-right">
                                        {formatPrice(item.unitPrice * item.quantity)}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}

                {/* Input Kode Kupon (Phase 5E) */}
                <div className="rounded-2xl border border-dashed border-caramel/50 bg-[#FDFBF7] p-4 space-y-2">
                    <label className="flex items-center gap-1.5 text-xs font-bold text-primary">
                        <Tag className="h-3.5 w-3.5 text-caramel" />
                        <span>Punya Kode Promo / Kupon?</span>
                    </label>
                    <div className="flex gap-2">
                        <input
                            type="text"
                            placeholder="Contoh: FLOJAVA10 atau GEMASTIK20"
                            value={couponInput}
                            onChange={(e) => setCouponInput(e.target.value)}
                            className="flex-1 rounded-xl border border-border bg-white px-3 py-2 text-xs font-mono uppercase focus:border-primary focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={handleApplyCoupon}
                            className="rounded-xl bg-secondary px-4 py-2 text-xs font-bold text-white hover:opacity-90"
                        >
                            Pakai
                        </button>
                    </div>
                    {couponError && <p className="text-[11px] font-semibold text-red-600">{couponError}</p>}
                    {appliedCoupon && VALID_COUPONS[appliedCoupon] && (
                        <p className="text-[11px] font-semibold text-emerald-700">
                            Kupon <strong>{appliedCoupon}</strong> aktif ({VALID_COUPONS[appliedCoupon].label})
                        </p>
                    )}
                </div>

                {/* Rincian Biaya */}
                <div className="space-y-1.5 border-t border-border pt-4 text-xs">
                    <div className="flex justify-between text-muted">
                        <span>Subtotal</span>
                        <span className="font-mono font-semibold text-text-dark">{formatPrice(subtotal)}</span>
                    </div>
                    {couponDiscount > 0 && (
                        <div className="flex justify-between text-emerald-700 font-semibold">
                            <span>Potongan Kupon ({appliedCoupon})</span>
                            <span className="font-mono">-{formatPrice(couponDiscount)}</span>
                        </div>
                    )}
                    <div className="flex items-center justify-between pt-2">
                        <span className="font-bold uppercase tracking-wider text-primary">Total Pembayaran</span>
                        <span className="font-serif text-2xl font-bold text-primary">{formatPrice(grandTotal)}</span>
                    </div>
                </div>

                <button
                    type="button"
                    disabled={!activeHold || failedLines.length > 0 || detailedItems.length === 0}
                    onClick={handleConfirmPayment}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-2xl bg-primary px-6 py-4 text-sm font-bold text-white shadow-md hover:bg-[#152e22] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed transition-all"
                >
                    <CreditCard className="h-4 w-4" />
                    <span>Bayar Sekarang (Simulasi Midtrans Snap)</span>
                </button>

                <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                    Stok otomatis kembali tersedia jika pembayaran melewati batas waktu 15 menit.
                </p>
            </div>

            {/* Modal Waktu Habis */}
            {isExpiredModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-w-md w-full rounded-3xl bg-white p-6 text-center space-y-4 shadow-2xl">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-amber-100 text-amber-600">
                            <Clock className="h-6 w-6" />
                        </div>
                        <h3 className="font-serif text-xl font-bold text-primary">Waktu Habis, Stok Dilepas</h3>
                        <p className="text-xs text-text-dark/70">
                            Batas waktu pembayaran 15 menit telah berakhir. Stok yang ditahan telah dikembalikan ke etalase.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setIsExpiredModalOpen(false);
                                router.push('/marketplace');
                            }}
                            className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-white hover:bg-[#152e22]"
                        >
                            Kembali ke Katalog
                        </button>
                    </div>
                </div>
            )}

            {/* Modal Pembayaran Berhasil */}
            {isSuccessModalOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="max-w-md w-full rounded-3xl bg-white p-6 text-center space-y-4 shadow-2xl">
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-600">
                            <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <h3 className="font-serif text-xl font-bold text-primary">Pembayaran Berhasil!</h3>
                        <p className="text-xs text-text-dark/70">
                            Reservasi stok telah dikonfirmasi dan stok produk di etalase telah berkurang secara otomatis.
                        </p>
                        <button
                            type="button"
                            onClick={() => {
                                setIsSuccessModalOpen(false);
                                router.push('/marketplace');
                            }}
                            className="w-full rounded-xl bg-primary py-3 text-xs font-bold text-white hover:bg-[#152e22]"
                        >
                            Selesai &amp; Lihat Sisa Stok
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import {
    StockKey,
    StockReservation,
    ReservationSource,
} from '@/types/reservation';
import {
    getAvailable,
    getReservedQty,
    tryReserve,
    confirmReservation,
    releaseReservation,
    sweepExpired,
} from '@/services/stockService';
import { CHECKOUT_RESERVATION_TTL_MS } from '@/utils/constants';
import { getNow } from './useClockStore';
import { useProductStore } from './useProductStore';

export interface ReserveLineInput {
    productId: string;
    variantId?: string;
    quantity: number;
    name?: string;
}

export interface FailedReserveLine extends ReserveLineInput {
    available: number;
    reason: 'insufficient' | 'invalid-quantity';
}

interface ReservationState {
    reservations: StockReservation[];
    reserveSingle: (params: {
        key: StockKey;
        ownerId: string;
        quantity: number;
        source: ReservationSource;
        ttlMs: number;
        refId?: string;
    }) => { ok: boolean; available: number; reservation?: StockReservation };
    reserveItems: (
        items: ReserveLineInput[],
        ownerId: string,
        refId: string,
        ttlMs?: number
    ) => { ok: boolean; failed: FailedReserveLine[] };
    release: (refId: string) => void;
    releaseById: (id: string) => void;
    confirm: (refId: string) => { ok: boolean; error?: string };
    sweep: () => void;
    resetAll: () => void;
}

function getRawStock(key: StockKey): number {
    const product = useProductStore.getState().products.find((p) => p.id === key.productId);
    if (!product) return 0;
    if (key.variantId && product.variants) {
        return product.variants.find((v) => v.id === key.variantId)?.stock ?? 0;
    }
    return product.stockKg;
}

export const useReservationStore = create<ReservationState>()(
    persist(
        (set, get) => ({
            reservations: [],

            reserveSingle: ({ key, ownerId, quantity, source, ttlMs, refId }) => {
                const now = getNow();
                const totalStock = getRawStock(key);
                const { result, reservations } = tryReserve({
                    totalStock,
                    reservations: get().reservations,
                    key,
                    ownerId,
                    quantity,
                    source,
                    ttlMs,
                    now,
                    refId,
                });

                if (result.ok) {
                    set({ reservations });
                    return { ok: true, available: totalStock - quantity, reservation: result.reservation };
                }
                return { ok: false, available: result.available };
            },

            reserveItems: (items, ownerId, refId, ttlMs = CHECKOUT_RESERVATION_TTL_MS) => {
                const now = getNow();
                let workingReservations = [...get().reservations];
                const failed: FailedReserveLine[] = [];

                for (const item of items) {
                    const key: StockKey = { productId: item.productId, variantId: item.variantId };
                    const totalStock = getRawStock(key);
                    const { result, reservations } = tryReserve({
                        totalStock,
                        reservations: workingReservations,
                        key,
                        ownerId,
                        quantity: item.quantity,
                        source: 'checkout',
                        ttlMs,
                        now,
                        refId,
                    });

                    if (!result.ok) {
                        failed.push({
                            ...item,
                            available: result.available,
                            reason: result.reason,
                        });
                    } else {
                        workingReservations = reservations;
                    }
                }

                // All-or-nothing: jika ada 1 item gagal, jangan simpan reservasi parsial
                if (failed.length > 0) {
                    return { ok: false, failed };
                }

                set({ reservations: workingReservations });
                return { ok: true, failed: [] };
            },

            release: (refId) => {
                set((state) => ({
                    reservations: state.reservations.map((r) =>
                        r.refId === refId && r.status === 'active' ? { ...r, status: 'released' } : r
                    ),
                }));
            },

            releaseById: (id) => {
                set((state) => ({
                    reservations: releaseReservation(state.reservations, id),
                }));
            },

            confirm: (refId) => {
                const now = getNow();
                const activeLines = get().reservations.filter(
                    (r) => r.refId === refId && r.status === 'active'
                );

                if (activeLines.length === 0) {
                    return { ok: false, error: 'Tidak ada reservasi aktif untuk transaksi ini.' };
                }

                let working = [...get().reservations];
                for (const line of activeLines) {
                    const res = confirmReservation(working, line.id, now);
                    if (!res.ok) {
                        set({ reservations: res.reservations });
                        return {
                            ok: false,
                            error: res.error === 'expired' ? 'Waktu reservasi telah habis.' : 'Reservasi sudah diproses.',
                        };
                    }
                    working = res.reservations;
                }

                // Commit ke state & kurangi stok riil di useProductStore
                set({ reservations: working });
                const decrementStock = useProductStore.getState().decrementStock;
                for (const line of activeLines) {
                    decrementStock(line.productId, line.variantId, line.quantity);
                }

                return { ok: true };
            },

            sweep: () => {
                const now = getNow();
                set((state) => ({
                    reservations: sweepExpired(state.reservations, now),
                }));
            },

            resetAll: () => set({ reservations: [] }),
        }),
        {
            name: 'flojava-reservations',
            storage: createJSONStorage(() => sessionStorage),
            partialize: (state) => ({ reservations: state.reservations }),
        }
    )
);

export function useAvailableStock(key: StockKey, totalStock: number): number {
    const reservations = useReservationStore((s) => s.reservations);
    return getAvailable(totalStock, reservations, key, getNow());
}

export function useReservedStock(key: StockKey): number {
    const reservations = useReservationStore((s) => s.reservations);
    return getReservedQty(reservations, key, getNow());
}

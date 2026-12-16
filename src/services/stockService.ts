import {
  StockKey,
  StockReservation,
  ReservationSource,
  ReserveResult,
} from '@/types/reservation';

export function keyOf(k: StockKey): string {
  return k.variantId ? `${k.productId}::${k.variantId}` : k.productId;
}

export function isActive(r: StockReservation, now: number): boolean {
  return r.status === 'active' && r.expiresAt > now;
}

export function getReservedQty(
  reservations: StockReservation[],
  key: StockKey,
  now: number,
  excludeOwnerId?: string
): number {
  const target = keyOf(key);
  return reservations.reduce((sum, r) => {
    if (keyOf(r) !== target) return sum;
    if (!isActive(r, now)) return sum;
    if (excludeOwnerId && r.ownerId === excludeOwnerId) return sum;
    return sum + r.quantity;
  }, 0);
}

export function getAvailable(
  totalStock: number,
  reservations: StockReservation[],
  key: StockKey,
  now: number,
  excludeOwnerId?: string
): number {
  const reserved = getReservedQty(reservations, key, now, excludeOwnerId);
  return Math.max(0, totalStock - reserved);
}

export function tryReserve(params: {
  totalStock: number;
  reservations: StockReservation[];
  key: StockKey;
  ownerId: string;
  quantity: number;
  source: ReservationSource;
  ttlMs: number;
  now: number;
  refId?: string;
}): { result: ReserveResult; reservations: StockReservation[] } {
  const { totalStock, reservations, key, ownerId, quantity, source, ttlMs, now, refId } = params;

  const isB2C = Boolean(key.variantId);
  const isValidQty =
    typeof quantity === 'number' &&
    Number.isFinite(quantity) &&
    quantity > 0 &&
    (!isB2C || Number.isInteger(quantity));

  const available = getAvailable(totalStock, reservations, key, now, ownerId);

  if (!isValidQty) {
    return {
      result: { ok: false, reason: 'invalid-quantity', available },
      reservations,
    };
  }

  if (quantity > available) {
    return {
      result: { ok: false, reason: 'insufficient', available },
      reservations,
    };
  }

  const targetKey = keyOf(key);
  // Idempotent: ganti reservasi aktif milik owner & refId yang sama
  const filtered = reservations.map((r) => {
    if (
      isActive(r, now) &&
      r.ownerId === ownerId &&
      keyOf(r) === targetKey &&
      (r.refId ?? '') === (refId ?? '')
    ) {
      return { ...r, status: 'released' as const };
    }
    return r;
  });

  const newReservation: StockReservation = {
    id: `res-${now}-${Math.random().toString(36).slice(2, 7)}`,
    productId: key.productId,
    variantId: key.variantId,
    ownerId,
    quantity,
    source,
    status: 'active',
    createdAt: now,
    expiresAt: now + ttlMs,
    refId,
  };

  return {
    result: { ok: true, reservation: newReservation },
    reservations: [...filtered, newReservation],
  };
}

export function confirmReservation(
  reservations: StockReservation[],
  id: string,
  now: number
): {
  ok: boolean;
  error?: 'not-found' | 'expired' | 'already-final';
  reservations: StockReservation[];
} {
  const target = reservations.find((r) => r.id === id);
  if (!target) return { ok: false, error: 'not-found', reservations };
  if (target.status !== 'active') return { ok: false, error: 'already-final', reservations };
  if (target.expiresAt <= now) {
    return {
      ok: false,
      error: 'expired',
      reservations: reservations.map((r) => (r.id === id ? { ...r, status: 'expired' } : r)),
    };
  }

  return {
    ok: true,
    reservations: reservations.map((r) => (r.id === id ? { ...r, status: 'confirmed' } : r)),
  };
}

export function releaseReservation(
  reservations: StockReservation[],
  id: string
): StockReservation[] {
  return reservations.map((r) =>
    r.id === id && r.status === 'active' ? { ...r, status: 'released' } : r
  );
}

export function sweepExpired(
  reservations: StockReservation[],
  now: number
): StockReservation[] {
  return reservations.map((r) =>
    r.status === 'active' && r.expiresAt <= now ? { ...r, status: 'expired' } : r
  );
}

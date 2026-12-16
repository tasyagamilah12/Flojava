export type ReservationStatus = 'active' | 'confirmed' | 'released' | 'expired';
export type ReservationSource = 'checkout' | 'contract';

export interface StockKey {
  productId: string;
  variantId?: string;
}

export interface StockReservation extends StockKey {
  id: string;
  ownerId: string;
  quantity: number;
  source: ReservationSource;
  status: ReservationStatus;
  createdAt: number;
  expiresAt: number;
  refId?: string;
}

export type ReserveResult =
  | { ok: true; reservation: StockReservation }
  | { ok: false; reason: 'insufficient' | 'invalid-quantity'; available: number };

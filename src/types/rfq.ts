export type RFQStatus =
  | 'pending'        // buyer submitted, seller hasn't responded
  | 'counter'        // seller sent counter-offer, waiting buyer response
  | 'accepted'       // both parties agreed
  | 'rejected'       // seller or buyer rejected
  | 'contract';      // moved to contract stage (final)

export interface RFQ {
  id: string;
  productId: string;
  productName: string;
  buyerName: string;
  sellerName: string;
  requestedKg: number;
  offeredPricePerKg: number;    // buyer's offered price
  counterPricePerKg?: number;   // seller's counter price
  finalPricePerKg?: number;     // agreed price after negotiation
  status: RFQStatus;
  notes: string;
  requestedAt: string;          // ISO 8601
  updatedAt: string;
  sampleRequested: boolean;
}

export function isRFQActionable(rfq: RFQ, role: 'buyer' | 'seller'): boolean {
  if (role === 'seller') return rfq.status === 'pending';
  if (role === 'buyer')  return rfq.status === 'counter';
  return false;
}

export * from './review';


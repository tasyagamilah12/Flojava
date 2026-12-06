import { create } from 'zustand';
import { RFQ } from '@/types/rfq';
import { mockRFQs } from '@/data/rfqs';

export interface SubmitRFQPayload {
  productId: string;
  productName: string;
  buyerName?: string;
  sellerName?: string;
  requestedKg: number;
  offeredPricePerKg: number;
  notes?: string;
  sampleRequested?: boolean;
}

interface RFQState {
  rfqs: RFQ[];
  submitRFQ: (payload: SubmitRFQPayload) => string;
  counterOffer: (rfqId: string, counterPrice: number) => void;
  acceptRFQ: (rfqId: string) => void;
  moveToContract: (rfqId: string) => void;
  rejectRFQ: (rfqId: string) => void;
  getRFQById: (id: string) => RFQ | undefined;
  getRFQsByProduct: (productId: string) => RFQ[];
}

export const useRFQStore = create<RFQState>((set, get) => ({
  rfqs: mockRFQs,

  submitRFQ: (payload: SubmitRFQPayload) => {
    const id = `rfq-${String(get().rfqs.length + 1).padStart(3, '0')}`;
    const now = new Date().toISOString();
    const newRFQ: RFQ = {
      id,
      productId: payload.productId,
      productName: payload.productName,
      buyerName: payload.buyerName || 'Kala Cerita Roastery (Buyer)',
      sellerName: payload.sellerName || 'Koperasi Produsen Flojava',
      requestedKg: payload.requestedKg,
      offeredPricePerKg: payload.offeredPricePerKg,
      status: 'pending',
      notes: payload.notes || '',
      requestedAt: now,
      updatedAt: now,
      sampleRequested: Boolean(payload.sampleRequested),
    };

    set((state) => ({
      rfqs: [newRFQ, ...state.rfqs],
    }));

    return id;
  },

  counterOffer: (rfqId: string, counterPrice: number) => {
    set((state) => ({
      rfqs: state.rfqs.map((rfq) =>
        rfq.id === rfqId
          ? {
              ...rfq,
              status: 'counter',
              counterPricePerKg: counterPrice,
              updatedAt: new Date().toISOString(),
            }
          : rfq
      ),
    }));
  },

  acceptRFQ: (rfqId: string) => {
    set((state) => ({
      rfqs: state.rfqs.map((rfq) =>
        rfq.id === rfqId
          ? {
              ...rfq,
              status: 'accepted',
              finalPricePerKg: rfq.counterPricePerKg ?? rfq.offeredPricePerKg,
              updatedAt: new Date().toISOString(),
            }
          : rfq
      ),
    }));
  },

  moveToContract: (rfqId: string) => {
    set((state) => ({
      rfqs: state.rfqs.map((rfq) =>
        rfq.id === rfqId
          ? {
              ...rfq,
              status: 'contract',
              updatedAt: new Date().toISOString(),
            }
          : rfq
      ),
    }));
  },

  rejectRFQ: (rfqId: string) => {
    set((state) => ({
      rfqs: state.rfqs.map((rfq) =>
        rfq.id === rfqId
          ? {
              ...rfq,
              status: 'rejected',
              updatedAt: new Date().toISOString(),
            }
          : rfq
      ),
    }));
  },

  getRFQById: (id: string) => {
    return get().rfqs.find((r) => r.id === id);
  },

  getRFQsByProduct: (productId: string) => {
    return get().rfqs.filter((r) => r.productId === productId);
  },
}));

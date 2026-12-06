import { create } from 'zustand';
import { Review, ReviewFormPayload } from '@/types/review';
import { mockReviews } from '@/data/reviews';
import { useProductStore } from './useProductStore';

interface ReviewState {
  reviews: Review[];
  submitReview: (payload: ReviewFormPayload) => string;
  replyToReview: (reviewId: string, reply: string) => void;
  hideReview: (reviewId: string) => void;
  showReview: (reviewId: string) => void;
  getReviewsByProduct: (productId: string) => Review[];
  getAggregateRating: (productId: string) => { score: number; count: number } | null;
  canReview: (productId: string, orderId: string) => boolean;
}

export const useReviewStore = create<ReviewState>((set, get) => ({
  reviews: mockReviews,

  submitReview: (payload: ReviewFormPayload) => {
    const nextNum =
      get().reviews.reduce((max, r) => {
        const match = r.id.match(/^rev-(\d+)$/);
        return match ? Math.max(max, parseInt(match[1], 10)) : max;
      }, 0) + 1;
    const id = `rev-${String(nextNum).padStart(3, '0')}`;

    const product = useProductStore.getState().products.find((p) => p.id === payload.productId);
    const productName = product ? product.name : 'Produk Kopi';
    const productSlug = product ? product.slug : payload.productId;

    const buyerName = payload.buyerName?.trim() || 'Pembeli Terverifikasi';
    const buyerInitial =
      payload.buyerInitial?.trim() || buyerName.charAt(0).toUpperCase() || 'P';

    const now = new Date().toISOString();
    const newReview: Review = {
      id,
      productId: payload.productId,
      productName,
      productSlug,
      buyerName,
      buyerInitial,
      orderId: payload.orderId.trim(),
      score: Math.min(5, Math.max(1, Math.round(payload.score))),
      title: payload.title?.trim() || undefined,
      body: payload.body.trim(),
      status: 'published',
      createdAt: now,
      updatedAt: now,
      helpfulCount: 0,
    };

    set((state) => ({
      reviews: [...state.reviews, newReview],
    }));

    const aggregate = get().getAggregateRating(payload.productId);
    if (aggregate) {
      useProductStore.getState().updateProductRating(payload.productId, aggregate.score, aggregate.count);
    }

    return id;
  },

  replyToReview: (reviewId: string, reply: string) => {
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              vendorReply: reply.trim(),
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));
  },

  hideReview: (reviewId: string) => {
    const target = get().reviews.find((r) => r.id === reviewId);
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              status: 'hidden',
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));

    if (target) {
      const aggregate = get().getAggregateRating(target.productId);
      if (aggregate) {
        useProductStore.getState().updateProductRating(target.productId, aggregate.score, aggregate.count);
      }
    }
  },

  showReview: (reviewId: string) => {
    const target = get().reviews.find((r) => r.id === reviewId);
    set((state) => ({
      reviews: state.reviews.map((r) =>
        r.id === reviewId
          ? {
              ...r,
              status: 'published',
              updatedAt: new Date().toISOString(),
            }
          : r
      ),
    }));

    if (target) {
      const aggregate = get().getAggregateRating(target.productId);
      if (aggregate) {
        useProductStore.getState().updateProductRating(target.productId, aggregate.score, aggregate.count);
      }
    }
  },

  getReviewsByProduct: (productId: string) => {
    return get()
      .reviews
      .filter((r) => r.productId === productId && r.status === 'published')
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  },

  getAggregateRating: (productId: string) => {
    const published = get().reviews.filter(
      (r) => r.productId === productId && r.status === 'published'
    );
    if (published.length === 0) return null;

    const totalScore = published.reduce((sum, r) => sum + r.score, 0);
    const avg = totalScore / published.length;
    const score = Math.round(avg * 10) / 10;

    return {
      score,
      count: published.length,
    };
  },

  canReview: (productId: string, orderId: string) => {
    if (!orderId || !orderId.trim()) return false;
    const normalizedOrderId = orderId.trim().toLowerCase();
    const alreadyReviewed = get().reviews.some(
      (r) => r.productId === productId && r.orderId.trim().toLowerCase() === normalizedOrderId
    );
    return !alreadyReviewed;
  },
}));


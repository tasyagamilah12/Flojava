export type ReviewStatus = 'published' | 'hidden';  // admin can hide

export interface Review {
  id: string;
  productId: string;
  productName: string;
  productSlug: string;
  buyerName: string;       // display name, not email
  buyerInitial: string;    // single char for avatar (e.g. "T")
  orderId: string;         // ties review to a real order
  score: number;           // 1–5, integer
  title?: string;          // optional short title
  body: string;            // review text, min 10 chars
  vendorReply?: string;    // vendor's public reply
  status: ReviewStatus;
  createdAt: string;       // ISO 8601
  updatedAt: string;
  helpfulCount: number;    // future feature seed, default 0
}

export interface ReviewFormPayload {
  productId: string;
  orderId: string;
  score: number;
  title?: string;
  body: string;
  buyerName?: string;
  buyerInitial?: string;
}



export type VendorStatus = 'pending' | 'approved' | 'rejected' | 'inactive';

export interface VendorDocument {
  type: 'KTP' | 'NIB' | 'NPWP';
  provided: boolean;
}

export interface VendorRecord {
  id: string;
  businessName: string;
  ownerName: string;
  city: string;
  status: VendorStatus;
  productCount: number;
  totalSales: number;
  documents: VendorDocument[];
  submittedAt: string;
  rejectionReason?: string;
  verifiedAt?: string;
}

export type ComplaintStatus = 'open' | 'resolved';
export type ComplaintResolution = 'full-refund' | 'partial-refund' | 'rejected';

export interface Complaint {
  id: string;
  orderNumber: string;
  buyerName: string;
  vendorName: string;
  productName: string;
  reason: string;
  orderValue: number;
  status: ComplaintStatus;
  resolution?: ComplaintResolution;
  refundAmount?: number;
  adminNote?: string;
  createdAt: string;
  resolvedAt?: string;
}

export type TransactionCategory = 'coffee' | 'spices' | 'herbal' | 'essential-oil';

export interface TransactionRecord {
  id: string;
  date: string;
  vendorId: string;
  category: TransactionCategory;
  total: number;
  status: 'paid' | 'pending' | 'failed';
}

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  productCount: number;
}

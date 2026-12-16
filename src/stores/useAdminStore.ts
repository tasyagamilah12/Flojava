import { create } from 'zustand';
import {
  VendorRecord,
  Complaint,
  ComplaintResolution,
  CategoryRecord,
  TransactionRecord,
} from '@/types/admin';
import {
  mockVendors,
  mockComplaints,
  mockCategories,
  mockTransactions,
} from '@/data/admin';
import { useToastStore } from './useToastStore';

export interface ActionResult {
  ok: boolean;
  error?: string;
}

interface AdminState {
  vendors: VendorRecord[];
  complaints: Complaint[];
  categories: CategoryRecord[];
  transactions: TransactionRecord[];

  approveVendor: (id: string) => ActionResult;
  rejectVendor: (id: string, reason: string) => ActionResult;
  deactivateVendor: (id: string) => ActionResult;
  reactivateVendor: (id: string) => ActionResult;

  resolveComplaint: (
    id: string,
    resolution: ComplaintResolution,
    refundAmount?: number,
    note?: string
  ) => ActionResult;

  addCategory: (name: string) => ActionResult;
  renameCategory: (id: string, name: string) => ActionResult;
  removeCategory: (id: string) => ActionResult;
}

function toSlug(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

export const useAdminStore = create<AdminState>((set, get) => ({
  vendors: mockVendors,
  complaints: mockComplaints,
  categories: mockCategories,
  transactions: mockTransactions,

  approveVendor: (id: string) => {
    const target = get().vendors.find((v) => v.id === id);
    if (!target) return { ok: false, error: 'Vendor tidak ditemukan.' };

    const now = new Date().toISOString();
    set((state) => ({
      vendors: state.vendors.map((v) =>
        v.id === id
          ? {
              ...v,
              status: 'approved',
              verifiedAt: now,
              rejectionReason: undefined,
            }
          : v
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Vendor "${target.businessName}" berhasil disetujui.`, 'success');
    return { ok: true };
  },

  rejectVendor: (id: string, reason: string) => {
    const target = get().vendors.find((v) => v.id === id);
    if (!target) return { ok: false, error: 'Vendor tidak ditemukan.' };

    const trimmedReason = reason.trim();
    if (trimmedReason.length < 10) {
      const msg = 'Alasan penolakan minimal 10 karakter.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    set((state) => ({
      vendors: state.vendors.map((v) =>
        v.id === id
          ? {
              ...v,
              status: 'rejected',
              rejectionReason: trimmedReason,
              verifiedAt: undefined,
            }
          : v
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Pengajuan vendor "${target.businessName}" telah ditolak.`, 'info');
    return { ok: true };
  },

  deactivateVendor: (id: string) => {
    const target = get().vendors.find((v) => v.id === id);
    if (!target) return { ok: false, error: 'Vendor tidak ditemukan.' };

    set((state) => ({
      vendors: state.vendors.map((v) =>
        v.id === id ? { ...v, status: 'inactive' } : v
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Vendor "${target.businessName}" dinonaktifkan. Produk disembunyikan.`, 'warning');
    return { ok: true };
  },

  reactivateVendor: (id: string) => {
    const target = get().vendors.find((v) => v.id === id);
    if (!target) return { ok: false, error: 'Vendor tidak ditemukan.' };

    set((state) => ({
      vendors: state.vendors.map((v) =>
        v.id === id
          ? {
              ...v,
              status: 'approved',
              verifiedAt: v.verifiedAt ?? new Date().toISOString(),
            }
          : v
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Vendor "${target.businessName}" diaktifkan kembali.`, 'success');
    return { ok: true };
  },

  resolveComplaint: (
    id: string,
    resolution: ComplaintResolution,
    refundAmount?: number,
    note?: string
  ) => {
    const target = get().complaints.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Komplain tidak ditemukan.' };

    if (target.status === 'resolved') {
      const msg = 'Komplain ini sudah diselesaikan sebelumnya.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    let finalRefund = 0;
    if (resolution === 'full-refund') {
      finalRefund = target.orderValue;
    } else if (resolution === 'partial-refund') {
      if (
        typeof refundAmount !== 'number' ||
        Number.isNaN(refundAmount) ||
        refundAmount <= 0 ||
        refundAmount >= target.orderValue
      ) {
        const msg = 'Nominal refund sebagian harus lebih dari Rp 0 dan kurang dari nilai pesanan.';
        useToastStore.getState().showToast(msg, 'error');
        return { ok: false, error: msg };
      }
      finalRefund = Math.round(refundAmount);
    }

    const now = new Date().toISOString();
    set((state) => ({
      complaints: state.complaints.map((c) =>
        c.id === id
          ? {
              ...c,
              status: 'resolved',
              resolution,
              refundAmount: finalRefund,
              adminNote: note?.trim() || undefined,
              resolvedAt: now,
            }
          : c
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Komplain ${target.orderNumber} berhasil diselesaikan.`, 'success');
    return { ok: true };
  },

  addCategory: (name: string) => {
    const trimmed = name.trim();
    if (trimmed.length < 2) {
      const msg = 'Nama kategori minimal 2 karakter.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const slug = toSlug(trimmed);
    const exists = get().categories.some(
      (c) => c.slug === slug || c.name.toLowerCase() === trimmed.toLowerCase()
    );
    if (exists) {
      const msg = 'Kategori dengan nama tersebut sudah terdaftar.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const nextNum =
      get().categories.reduce((max, c) => {
        const m = c.id.match(/^cat-(\d+)$/);
        return m ? Math.max(max, parseInt(m[1], 10)) : max;
      }, 0) + 1;

    const newCat: CategoryRecord = {
      id: `cat-${String(nextNum).padStart(3, '0')}`,
      slug: slug || `kategori-${nextNum}`,
      name: trimmed,
      productCount: 0,
    };

    set((state) => ({
      categories: [...state.categories, newCat],
    }));

    useToastStore
      .getState()
      .showToast(`Kategori "${trimmed}" berhasil ditambahkan.`, 'success');
    return { ok: true };
  },

  renameCategory: (id: string, name: string) => {
    const target = get().categories.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Kategori tidak ditemukan.' };

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      const msg = 'Nama kategori minimal 2 karakter.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    const slug = toSlug(trimmed);
    const duplicate = get().categories.some(
      (c) => c.id !== id && (c.slug === slug || c.name.toLowerCase() === trimmed.toLowerCase())
    );
    if (duplicate) {
      const msg = 'Nama kategori sudah digunakan oleh kategori lain.';
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    set((state) => ({
      categories: state.categories.map((c) =>
        c.id === id ? { ...c, name: trimmed, slug: slug || c.slug } : c
      ),
    }));

    useToastStore
      .getState()
      .showToast(`Kategori diperbarui menjadi "${trimmed}".`, 'success');
    return { ok: true };
  },

  removeCategory: (id: string) => {
    const target = get().categories.find((c) => c.id === id);
    if (!target) return { ok: false, error: 'Kategori tidak ditemukan.' };

    if (target.productCount > 0) {
      const msg = `Kategori "${target.name}" masih memiliki ${target.productCount} produk dan tidak dapat dihapus.`;
      useToastStore.getState().showToast(msg, 'error');
      return { ok: false, error: msg };
    }

    set((state) => ({
      categories: state.categories.filter((c) => c.id !== id),
    }));

    useToastStore
      .getState()
      .showToast(`Kategori "${target.name}" berhasil dihapus.`, 'info');
    return { ok: true };
  },
}));

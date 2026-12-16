import { create } from 'zustand';
import { Product, ProductCategory } from '@/types/product';
import { mockProducts } from '@/data/products';

interface ProductState {
  products: Product[];
  getBySlug: (slug: string) => Product | undefined;
  getByCategory: (cat: ProductCategory) => Product[];
  searchProducts: (query: string) => Product[];
  updateProductRating: (productId: string, score: number, count: number) => void;
  decrementStock: (productId: string, variantId: string | undefined, qty: number) => void;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: mockProducts,

  getBySlug: (slug: string) => {
    return get().products.find((p) => p.slug === slug);
  },

  getByCategory: (cat: ProductCategory) => {
    return get().products.filter((p) => p.category === cat);
  },

  searchProducts: (query: string) => {
    const q = query.trim().toLowerCase();
    if (!q) return get().products;
    return get().products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.shortName.toLowerCase().includes(q) ||
        p.origin.region.toLowerCase().includes(q) ||
        p.origin.province.toLowerCase().includes(q) ||
        p.spec.flavorNotes?.some((n) => n.toLowerCase().includes(q))
    );
  },

  updateProductRating: (productId: string, score: number, count: number) => {
    set((state) => ({
      products: state.products.map((p) =>
        p.id === productId
          ? {
              ...p,
              rating: count > 0 ? { score, count } : null,
            }
          : p
      ),
    }));
  },

  decrementStock: (productId: string, variantId: string | undefined, qty: number) => {
    set((state) => ({
      products: state.products.map((p) => {
        if (p.id !== productId) return p;
        if (variantId && p.variants) {
          const updatedVariants = p.variants.map((v) =>
            v.id === variantId ? { ...v, stock: Math.max(0, v.stock - qty) } : v
          );
          const totalVariantStock = updatedVariants.reduce((acc, v) => acc + v.stock, 0);
          return {
            ...p,
            variants: updatedVariants,
            stockKg: totalVariantStock,
            stock:
              totalVariantStock === 0
                ? 'out-of-stock'
                : totalVariantStock <= 10
                ? 'low-stock'
                : 'in-stock',
          };
        }
        const nextKg = Math.max(0, p.stockKg - qty);
        return {
          ...p,
          stockKg: nextKg,
          stock: nextKg === 0 ? 'out-of-stock' : nextKg <= 20 ? 'low-stock' : p.stock,
        };
      }),
    }));
  },
}));

import { create } from 'zustand';
import { Product, ProductCategory } from '@/types/product';
import { mockProducts } from '@/data/products';

interface ProductState {
  products: Product[];
  getBySlug: (slug: string) => Product | undefined;
  getByCategory: (cat: ProductCategory) => Product[];
  searchProducts: (query: string) => Product[];
  updateProductRating: (productId: string, score: number, count: number) => void;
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
              rating: {
                score,
                count,
              },
            }
          : p
      ),
    }));
  },
}));

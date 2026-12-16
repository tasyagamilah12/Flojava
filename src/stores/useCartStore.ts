import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface CartLineItem {
    productId: string;
    variantId: string;
    quantity: number;
}

interface CartState {
    items: CartLineItem[];
    lastUpdatedAt: number | null;
    addItem: (productId: string, variantId: string, quantity: number) => void;
    updateQty: (productId: string, variantId: string, quantity: number) => void;
    removeItem: (productId: string, variantId: string) => void;
    clearCart: () => void;
}

export const useCartStore = create<CartState>()(
    persist(
        (set) => ({
            items: [],
            lastUpdatedAt: null,

            addItem: (productId, variantId, quantity) =>
                set((state) => {
                    const existing = state.items.find(
                        (i) => i.productId === productId && i.variantId === variantId
                    );
                    const nextItems = existing
                        ? state.items.map((i) =>
                            i.productId === productId && i.variantId === variantId
                                ? { ...i, quantity: i.quantity + quantity }
                                : i
                        )
                        : [...state.items, { productId, variantId, quantity }];

                    return { items: nextItems, lastUpdatedAt: Date.now() };
                }),

            updateQty: (productId, variantId, quantity) =>
                set((state) => ({
                    items:
                        quantity <= 0
                            ? state.items.filter(
                                (i) => !(i.productId === productId && i.variantId === variantId)
                            )
                            : state.items.map((i) =>
                                i.productId === productId && i.variantId === variantId
                                    ? { ...i, quantity }
                                    : i
                            ),
                    lastUpdatedAt: Date.now(),
                })),

            removeItem: (productId, variantId) =>
                set((state) => ({
                    items: state.items.filter(
                        (i) => !(i.productId === productId && i.variantId === variantId)
                    ),
                    lastUpdatedAt: Date.now(),
                })),

            clearCart: () => set({ items: [], lastUpdatedAt: null }),
        }),
        { name: 'flojava-cart' }
    )
);

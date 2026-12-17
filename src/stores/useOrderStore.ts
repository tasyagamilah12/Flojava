import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type OrderStatus = 'belum_bayar' | 'dikemas' | 'dikirim' | 'selesai' | 'dibatalkan';

export interface OrderItem {
    productId: string;
    productName: string;
    variantLabel: string;
    quantity: number;
    unitPrice: number;
}

export interface UserOrder {
    id: string;
    userId: string;
    createdAt: string;
    status: OrderStatus;
    items: OrderItem[];
    shippingMethod: string;
    shippingCost: number;
    paymentMethod: string;
    discount: number;
    total: number;
    recipientAddress: string;
}

interface OrderState {
    orders: UserOrder[];
    addOrder: (order: UserOrder) => void;
}

export const useOrderStore = create<OrderState>()(
    persist(
        (set) => ({
            orders: [],
            addOrder: (order) =>
                set((state) => ({
                    orders: [order, ...state.orders],
                })),
        }),
        { name: 'flojava-orders' }
    )
);

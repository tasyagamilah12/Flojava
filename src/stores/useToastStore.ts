import { create } from 'zustand';

export type ToastVariant = 'success' | 'error' | 'info' | 'warning';

export interface ToastItem {
  id: string;
  message: string;
  variant: ToastVariant;
  duration?: number;
}

interface ToastState {
  toasts: ToastItem[];
  showToast: (message: string, variant?: ToastVariant, duration?: number) => void;
  removeToast: (id: string) => void;
}

export const useToastStore = create<ToastState>((set) => ({
  toasts: [],

  showToast: (message: string, variant: ToastVariant = 'success', duration = 3000) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    const newToast: ToastItem = { id, message, variant, duration };

    set((state) => ({
      toasts: [...state.toasts, newToast],
    }));

    if (duration > 0) {
      setTimeout(() => {
        set((state) => ({
          toasts: state.toasts.filter((t) => t.id !== id),
        }));
      }, duration);
    }
  },

  removeToast: (id: string) => {
    set((state) => ({
      toasts: state.toasts.filter((t) => t.id !== id),
    }));
  },
}));

// Convenience helper methods
export const toast = {
  success: (msg: string, duration?: number) =>
    useToastStore.getState().showToast(msg, 'success', duration),
  error: (msg: string, duration?: number) =>
    useToastStore.getState().showToast(msg, 'error', duration),
  info: (msg: string, duration?: number) =>
    useToastStore.getState().showToast(msg, 'info', duration),
  warning: (msg: string, duration?: number) =>
    useToastStore.getState().showToast(msg, 'warning', duration),
};

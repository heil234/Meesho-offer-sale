import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { migrateLocalStorageKey } from '@/utils/customerSession';

migrateLocalStorageKey('bazario-cart', 'meesho-cart');

const lineKey = (productId, size) => `${productId}__${size ?? 'one'}`;
const MAX_QTY = 10;

/** Cart lines are stored as { key, productId, size, qty }. */
export const useCartStore = create(
  persist(
    (set) => ({
      items: [],
      add: (productId, size = null, qty = 1) =>
        set((state) => {
          const key = lineKey(productId, size);
          const existing = state.items.find((i) => i.key === key);
          if (existing) {
            return {
              items: state.items.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, MAX_QTY) } : i)),
            };
          }
          return { items: [...state.items, { key, productId, size, qty: Math.min(qty, MAX_QTY) }] };
        }),
      setQty: (key, qty) =>
        set((state) => ({
          items: state.items.map((i) => (i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, MAX_QTY)) } : i)),
        })),
      remove: (key) => set((state) => ({ items: state.items.filter((i) => i.key !== key) })),
      clear: () => set({ items: [] }),
    }),
    { name: 'meesho-cart', version: 1 },
  ),
);

export const CART_MAX_QTY = MAX_QTY;

export const selectCartCount = (state) => state.items.reduce((sum, i) => sum + i.qty, 0);

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { migrateLocalStorageKey } from '@/utils/customerSession';

migrateLocalStorageKey('bazario-wishlist', 'meesho-wishlist');

export const useWishlistStore = create(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((state) => ({ ids: state.ids.includes(id) ? state.ids.filter((x) => x !== id) : [id, ...state.ids] })),
      remove: (id) => set((state) => ({ ids: state.ids.filter((x) => x !== id) })),
    }),
    { name: 'meesho-wishlist', version: 1 },
  ),
);

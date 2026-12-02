import { create } from 'zustand';

let timer;

/** Single transient toast used for add-to-cart / wishlist feedback. */
export const useToastStore = create((set) => ({
  toast: null,
  show: (message, action = null) => {
    clearTimeout(timer);
    set({ toast: { id: Date.now(), message, action } });
    timer = setTimeout(() => set({ toast: null }), 2600);
  },
  dismiss: () => {
    clearTimeout(timer);
    set({ toast: null });
  },
}));

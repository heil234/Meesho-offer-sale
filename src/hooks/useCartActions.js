import { useCallback } from 'react';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { useToastStore } from '@/store/toastStore';

/** Shared add-to-cart / wishlist actions that also give toast feedback. */
export function useCartActions() {
  const add = useCartStore((s) => s.add);
  const toggle = useWishlistStore((s) => s.toggle);
  const show = useToastStore((s) => s.show);

  const addToCart = useCallback(
    (product, size = null, qty = 1) => {
      add(product.id, size, qty);
      show(`Added to cart${size ? ` · Size ${size}` : ''}`, { label: 'View Cart', to: '/cart' });
    },
    [add, show],
  );

  const toggleWishlist = useCallback(
    (product) => {
      const wasSaved = useWishlistStore.getState().ids.includes(product.id);
      toggle(product.id);
      show(wasSaved ? 'Removed from wishlist' : 'Saved to wishlist', wasSaved ? null : { label: 'View', to: '/wishlist' });
    },
    [toggle, show],
  );

  return { addToCart, toggleWishlist };
}

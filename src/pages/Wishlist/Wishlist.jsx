import { useMemo } from 'react';
import { Heart } from 'lucide-react';
import EmptyState from '@/components/EmptyState/EmptyState';
import ProductRail from '@/components/ProductRail/ProductRail';
import WishlistItem from './WishlistItem';
import { productById, products } from '@/data/products';
import { useWishlistStore } from '@/store/wishlistStore';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Wishlist() {
  usePageMeta('My Wishlist');
  const ids = useWishlistStore((s) => s.ids);
  const items = useMemo(() => ids.map((id) => productById[id]).filter(Boolean), [ids]);
  const suggestions = useMemo(() => products.filter((p) => p.badge === 'Bestseller' && !ids.includes(p.id)), [ids]);

  return (
    <div className="container-app py-4 sm:py-6">
      {items.length === 0 ? (
        <>
          <EmptyState
            icon={Heart}
            title="Your wishlist is empty"
            message="Tap the heart on any product to save it here for later."
            actionLabel="Explore Products"
            actionTo="/products"
          />
          <ProductRail title="Bestsellers You Might Love" products={suggestions} to="/products" />
        </>
      ) : (
        <>
          <h1 className="section-title mb-4">
            My Wishlist <span className="text-base font-semibold text-ink-muted">({items.length} items)</span>
          </h1>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 sm:gap-4 lg:grid-cols-4 2xl:grid-cols-5">
            {items.map((p) => (
              <WishlistItem key={p.id} product={p} />
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

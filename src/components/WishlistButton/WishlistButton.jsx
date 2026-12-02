import { Heart } from 'lucide-react';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartActions } from '@/hooks/useCartActions';

export default function WishlistButton({ product, className = '', variant = 'floating' }) {
  const saved = useWishlistStore((s) => s.ids.includes(product.id));
  const { toggleWishlist } = useCartActions();

  const base =
    variant === 'floating'
      ? 'h-9 w-9 rounded-full bg-white/95 shadow-card hover:scale-105'
      : 'btn-outline w-full sm:w-auto';

  return (
    <button
      type="button"
      onClick={() => toggleWishlist(product)}
      aria-pressed={saved}
      aria-label={saved ? `Remove ${product.title} from wishlist` : `Add ${product.title} to wishlist`}
      className={`inline-flex items-center justify-center transition ${base} ${className}`}
    >
      <Heart
        key={saved ? 'on' : 'off'}
        className={`h-[18px] w-[18px] ${saved ? 'animate-pop fill-error text-error' : 'text-ink-muted'}`}
        aria-hidden="true"
      />
      {variant !== 'floating' && <span>{saved ? 'Wishlisted' : 'Wishlist'}</span>}
    </button>
  );
}

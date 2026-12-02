import { Link } from 'react-router-dom';
import { Heart, MapPin, Menu, Search, ShoppingCart } from 'lucide-react';
import Logo from '@/components/Logo/Logo';
import CountBadge from '@/components/CountBadge/CountBadge';
import { useCartStore, selectCartCount } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

/** Compact mobile header: menu, brand, search, wishlist and cart. */
export default function MobileHeader({ onOpenMenu, onOpenSearch }) {
  const cartCount = useCartStore(selectCartCount);
  const wishCount = useWishlistStore((s) => s.ids.length);

  return (
    <div className="md:hidden">
      <div className="grid h-14 grid-cols-[40px_minmax(0,1fr)_auto] items-center gap-2 px-3">
        <button type="button" className="icon-btn shrink-0" onClick={onOpenMenu} aria-label="Open menu">
          <Menu className="h-6 w-6" aria-hidden="true" />
        </button>
        <Logo mobile className="justify-self-start" />
        <div className="flex shrink-0 items-center">
          <Link to="/account?tab=addresses" className="icon-btn" aria-label="Saved addresses">
            <MapPin className="h-[22px] w-[22px]" aria-hidden="true" />
          </Link>
          <Link to="/wishlist" className="icon-btn relative hidden min-[360px]:inline-flex" aria-label={`Wishlist, ${wishCount} items`}>
            <span className="relative">
              <Heart className="h-[22px] w-[22px]" aria-hidden="true" />
              <CountBadge count={wishCount} />
            </span>
          </Link>
          <Link to="/cart" className="icon-btn relative" aria-label={`Cart, ${cartCount} items`}>
            <span className="relative">
              <ShoppingCart className="h-[22px] w-[22px]" aria-hidden="true" />
              <CountBadge count={cartCount} />
            </span>
          </Link>
        </div>
      </div>
      <div className="px-3 pb-2.5">
        <button
          type="button"
          onClick={onOpenSearch}
          className="flex h-10 w-full items-center gap-2.5 rounded-lg border border-line bg-surface-muted px-3 text-left text-sm text-ink-subtle"
        >
          <Search className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
          <span className="truncate">Search for Sarees, Kurtis, Earbuds…</span>
        </button>
      </div>
    </div>
  );
}

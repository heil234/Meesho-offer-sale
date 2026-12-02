import { NavLink, useLocation } from 'react-router-dom';
import { Heart, Package, ShoppingCart, Tag, UserRound } from 'lucide-react';
import Logo from '@/components/Logo/Logo';
import SearchBar from '@/components/SearchBar/SearchBar';
import CountBadge from '@/components/CountBadge/CountBadge';
import { useCartStore, selectCartCount } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';

function HeaderAction({ to, icon: Icon, label, count, coupons = false }) {
  const location = useLocation();
  return (
    <NavLink
      to={to}
      className={({ isActive }) => {
        const isCouponsTab = new URLSearchParams(location.search).get('tab') === 'coupons';
        const active = coupons ? isActive && isCouponsTab : isActive && !(to === '/account' && isCouponsTab);
        return `relative flex h-[58px] min-w-[68px] flex-col items-center justify-center gap-0.5 border-l border-line px-2.5 text-xs font-semibold transition hover:text-primary xl:min-w-[76px] xl:px-3 ${
          active ? 'text-primary' : 'text-ink'
        }`
      }}
    >
      <span className="relative">
        <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
        <CountBadge count={count} />
      </span>
      <span>{label}</span>
    </NavLink>
  );
}

export default function DesktopHeader() {
  const cartCount = useCartStore(selectCartCount);
  const wishCount = useWishlistStore((s) => s.ids.length);
  const { search } = useLocation();
  const initialQuery = new URLSearchParams(search).get('q') ?? '';

  return (
    <div className="container-app hidden h-[80px] items-center gap-5 border-b border-line md:flex xl:gap-8">
      <Logo />
      <SearchBar
        key={initialQuery}
        initialQuery={initialQuery}
        className="min-w-0 flex-1"
        inputClassName="!h-12 !rounded-md !text-base !border-[#c8c6d6]"
      />

      <nav aria-label="Account and cart" className="ml-auto flex h-full shrink-0 items-center">
        <HeaderAction to="/account" icon={UserRound} label="Profile" />
        <HeaderAction to="/orders" icon={Package} label="Orders" />
        <HeaderAction to="/wishlist" icon={Heart} label="Wishlist" count={wishCount} />
        <HeaderAction to="/cart" icon={ShoppingCart} label="Cart" count={cartCount} />
        <HeaderAction to="/account?tab=coupons" icon={Tag} label="Coupons" coupons />
      </nav>
    </div>
  );
}

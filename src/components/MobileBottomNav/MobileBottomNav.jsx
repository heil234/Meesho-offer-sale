import { NavLink, useLocation } from 'react-router-dom';
import { Heart, LayoutGrid, Package, Tag, User } from 'lucide-react';
import CountBadge from '@/components/CountBadge/CountBadge';
import { useWishlistStore } from '@/store/wishlistStore';

const ITEMS = [
  { to: '/category/women-ethnic', label: 'Women Ethnic', icon: LayoutGrid },
  { to: '/products', label: 'Categories', icon: LayoutGrid },
  { to: '/wishlist', label: 'Wishlist', icon: Heart, badge: true },
  { to: '/orders', label: 'Orders', icon: Package },
  { to: '/account?tab=coupons', label: 'Coupons', icon: Tag },
  { to: '/account', label: 'Account', icon: User },
];

export default function MobileBottomNav() {
  const wishCount = useWishlistStore((s) => s.ids.length);
  const location = useLocation();
  return (
    <nav
      aria-label="Primary"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white pb-[env(safe-area-inset-bottom)] shadow-nav md:hidden"
    >
      <ul className="grid h-[60px] grid-cols-6">
        {ITEMS.map(({ to, label, icon: Icon, end, badge }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) => {
                const couponsTab = new URLSearchParams(location.search).get('tab') === 'coupons';
                const active = to === '/account?tab=coupons'
                  ? isActive && couponsTab
                  : isActive && !(to === '/account' && couponsTab);
                return `relative flex h-full flex-col items-center justify-center gap-0.5 text-[10px] font-semibold transition min-[360px]:text-[11px] ${
                  active ? 'text-primary before:absolute before:inset-x-2 before:top-0 before:h-[3px] before:rounded-b before:bg-primary min-[360px]:before:inset-x-4' : 'text-ink-muted'
                }`
              }}
            >
              <span className="relative">
                <Icon className="h-[22px] w-[22px]" aria-hidden="true" />
                {badge && <CountBadge count={wishCount} />}
              </span>
              <span className="flex h-7 w-full items-center justify-center px-0.5 text-center leading-tight">
                {label}
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}

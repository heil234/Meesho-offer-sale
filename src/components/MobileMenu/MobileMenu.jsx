import { Link } from 'react-router-dom';
import { ChevronRight, Heart, MapPin, Package, ShoppingCart, Tag, User } from 'lucide-react';
import Sheet from '@/components/Sheet/Sheet';
import { categories } from '@/data/categories';
import { usePreferencesStore } from '@/store/preferencesStore';

const QUICK_LINKS = [
  { to: '/orders', label: 'My Orders', icon: Package },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { to: '/cart', label: 'Cart', icon: ShoppingCart },
  { to: '/account?tab=addresses', label: 'Saved Addresses', icon: MapPin },
  { to: '/account?tab=coupons', label: 'Coupons & Vouchers', icon: Tag },
];

/** Slide-in navigation drawer for mobile. */
export default function MobileMenu({ open, onClose }) {
  const profileName = usePreferencesStore((state) => state.profile.name);
  return (
    <Sheet open={open} onClose={onClose} side="left" title="Menu" hideHeader>
      <div className="bg-gradient-to-br from-primary to-primary-dark px-4 pb-5 pt-6 text-white">
        <Link to="/account" onClick={onClose} className="flex items-center gap-3 rounded-lg">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/20">
            <User className="h-6 w-6" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-base font-extrabold">{profileName ? `Hello, ${profileName}` : 'Your account'}</span>
            <span className="text-xs text-white/80">{profileName ? 'View profile' : 'Set up your profile'}</span>
          </span>
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </Link>
      </div>

      <nav aria-label="Mobile">
        <ul className="border-b border-line py-2">
          {QUICK_LINKS.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <Link to={to} onClick={onClose} className="flex items-center gap-3 px-4 py-3 text-sm font-semibold text-ink hover:bg-surface-muted">
                <Icon className="h-5 w-5 text-ink-muted" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
        <p className="px-4 pb-1 pt-4 text-xs font-bold uppercase tracking-wide text-ink-subtle">Shop by category</p>
        <ul className="pb-6">
          {categories.map((c) => (
            <li key={c.id}>
              <Link
                to={`/category/${c.id}`}
                onClick={onClose}
                className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted"
              >
                <img src={c.image} alt="" width="36" height="36" className="h-9 w-9 rounded-full border border-line" loading="lazy" />
                <span className="flex-1">{c.name}</span>
                <ChevronRight className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </Sheet>
  );
}

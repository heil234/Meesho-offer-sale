import { Link, useSearchParams } from 'react-router-dom';
import { ChevronRight, Heart, MapPin, Package, Tag, UserRound } from 'lucide-react';
import AddressesTab from './AddressesTab';
import CouponsTab from './CouponsTab';
import ProfileTab from './ProfileTab';
import { usePageMeta } from '@/hooks/usePageMeta';

const MENU = [
  { tab: 'profile', label: 'My Profile', icon: UserRound },
  { to: '/orders', label: 'My Orders', icon: Package },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
  { tab: 'addresses', label: 'Saved Addresses', icon: MapPin },
  { tab: 'coupons', label: 'Coupons & Vouchers', icon: Tag },
];

const TABS = { profile: ProfileTab, addresses: AddressesTab, coupons: CouponsTab };
const TITLES = { profile: 'My Profile', addresses: 'Saved Addresses', coupons: 'Coupons & Vouchers' };

export default function Account() {
  const [params, setParams] = useSearchParams();
  const tab = TABS[params.get('tab')] ? params.get('tab') : 'profile';
  usePageMeta(TITLES[tab]);

  const ActiveTab = TABS[tab];
  const itemClass = (active) =>
    `flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-sm font-semibold transition ${
      active ? 'bg-primary-soft text-primary' : 'text-ink hover:bg-surface-muted'
    }`;

  return (
    <div className="container-app py-4 sm:py-6">
      <h1 className={`section-title mb-4 ${tab === 'addresses' || tab === 'coupons' || tab === 'profile' ? 'hidden md:block' : ''}`}>My Account</h1>
      <div className="grid gap-4 md:grid-cols-[260px_minmax(0,1fr)] md:gap-6">
        <aside className={`space-y-3 ${tab === 'addresses' || tab === 'coupons' || tab === 'profile' ? 'hidden md:block' : ''}`}>
          <nav aria-label="Account" className="card p-2">
            <ul>
              {MENU.map((m) => {
                const Icon = m.icon;
                const content = (
                  <>
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    <span className="flex-1">{m.label}</span>
                    <ChevronRight className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
                  </>
                );
                return (
                  <li key={m.label}>
                    {m.to ? (
                      <Link to={m.to} className={itemClass(false)}>
                        {content}
                      </Link>
                    ) : (
                      <button
                        type="button"
                        className={itemClass(tab === m.tab)}
                        aria-current={tab === m.tab ? 'page' : undefined}
                        onClick={() => setParams({ tab: m.tab })}
                      >
                        {content}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
          </nav>
        </aside>

        <section className="card min-w-0 p-4 sm:p-6" aria-labelledby="account-tab-title">
          <h2 id="account-tab-title" className="mb-4 text-lg font-extrabold text-ink">
            {tab ? TITLES[tab] : 'My Account'}
          </h2>
          {ActiveTab ? <ActiveTab /> : <p className="text-sm text-ink-muted">Choose My Orders, Wishlist, or Saved Addresses to view your account details.</p>}
        </section>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { ChevronDown, Mail, MapPin, Phone } from 'lucide-react';
import Logo from '@/components/Logo/Logo';
import { categories } from '@/data/categories';

const COLUMNS = [
  {
    title: 'Shop',
    links: categories.slice(0, 6).map((c) => ({ to: `/category/${c.id}`, label: c.name })),
  },
  {
    title: 'More Categories',
    links: [...categories.slice(6).map((c) => ({ to: `/category/${c.id}`, label: c.name })), { to: '/products', label: 'All Products' }],
  },
  {
    title: 'Your Account',
    links: [
      { to: '/account', label: 'My Account' },
      { to: '/orders', label: 'My Orders' },
      { to: '/wishlist', label: 'Wishlist' },
      { to: '/cart', label: 'Shopping Cart' },
      { to: '/account?tab=help', label: 'Help Center' },
      { to: '/app-info', label: 'App info' },
    ],
  },
];

function LinkList({ links }) {
  return (
    <ul className="space-y-2.5">
      {links.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className="rounded text-sm text-ink-muted transition hover:text-primary">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface-muted pb-[76px] md:pb-0">
      <div className="container-app grid gap-8 py-10 md:grid-cols-[1.4fr_repeat(3,1fr)] lg:gap-12">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-sm leading-relaxed text-ink-muted">
            Shop online from millions of products at the lowest prices — fashion, home, beauty and more, with free delivery.
          </p>
          <ul className="mt-4 space-y-2 text-sm text-ink-muted">
            <li className="flex items-center gap-2">
              <Phone className="h-4 w-4 shrink-0" aria-hidden="true" /> 1800-000-0000
            </li>
            <li className="flex items-center gap-2">
              <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> support@info.com
            </li>
            <li className="flex items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> Hyderabad, Telangana, India
            </li>
          </ul>
        </div>

        {/* Desktop columns */}
        {COLUMNS.map((col) => (
          <div key={col.title} className="hidden md:block">
            <h2 className="mb-4 text-sm font-extrabold text-ink">{col.title}</h2>
            <LinkList links={col.links} />
          </div>
        ))}

        {/* Mobile accordions */}
        <div className="-mt-2 divide-y divide-line border-y border-line md:hidden">
          {COLUMNS.map((col) => (
            <details key={col.title} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between py-3.5 text-sm font-extrabold text-ink [&::-webkit-details-marker]:hidden">
                {col.title}
                <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="pb-4">
                <LinkList links={col.links} />
              </div>
            </details>
          ))}
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-app px-4 py-4 text-center text-xs leading-relaxed text-ink-subtle">
          © 2026 Meesho Marketplace
        </p>
      </div>
    </footer>
  );
}

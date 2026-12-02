import { useState } from 'react';
import DesktopHeader from './DesktopHeader';
import MobileHeader from '@/components/MobileHeader/MobileHeader';
import MobileMenu from '@/components/MobileMenu/MobileMenu';
import MobileSearch from '@/components/MobileSearch/MobileSearch';
import CategoryNav from '@/components/CategoryNav/CategoryNav';

/** Sticky site header: dedicated layouts for desktop (md+) and mobile. */
export default function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 bg-white shadow-[0_1px_0_rgb(var(--c-border))]">
        <DesktopHeader />
        <MobileHeader onOpenMenu={() => setMenuOpen(true)} onOpenSearch={() => setSearchOpen(true)} />
        <CategoryNav />
      </header>
      <MobileMenu open={menuOpen} onClose={() => setMenuOpen(false)} />
      <MobileSearch open={searchOpen} onClose={() => setSearchOpen(false)} />
    </>
  );
}

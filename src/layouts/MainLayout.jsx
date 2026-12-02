import { Suspense, useEffect } from 'react';
import { Outlet, ScrollRestoration, useLocation, useMatch } from 'react-router-dom';
import Header from '@/components/Header/Header';
import Footer from '@/components/Footer/Footer';
import MobileBottomNav from '@/components/MobileBottomNav/MobileBottomNav';
import Toaster from '@/components/Toaster/Toaster';
import PageLoader from '@/components/PageLoader/PageLoader';

/** App shell: header, routed content (lazy, with skeleton fallback), footer and mobile nav. */
export default function MainLayout() {
  const { pathname } = useLocation();
  // Product and cart pages have their own sticky mobile action bars.
  const isProduct = useMatch('/product/:id');
  const isCart = useMatch('/cart');
  const showBottomNav = !isProduct && !isCart;

  useEffect(() => {
    document.getElementById('main')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:font-bold focus:text-primary focus:shadow-lift"
      >
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1} className="flex-1 outline-none focus-visible:ring-0 focus-visible:ring-offset-0">
        <Suspense fallback={<PageLoader />}>
          <div key={pathname} className="animate-fade-in">
            <Outlet />
          </div>
        </Suspense>
      </main>
      <Footer />
      {showBottomNav && <MobileBottomNav />}
      <Toaster />
      <ScrollRestoration />
    </div>
  );
}

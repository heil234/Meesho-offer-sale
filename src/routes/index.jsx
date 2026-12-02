import { Suspense, lazy } from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/layouts/MainLayout';
import LoadingProduct from '@/pages/ProductDetails/LoadingProduct';

// Home is eagerly loaded for the fastest first paint; other routes are code-split.
const loaders = {
  category: () => import('@/pages/Category/Category'),
  products: () => import('@/pages/Products/Products'),
  productDetails: () => import('@/pages/ProductDetails/ProductDetails'),
  search: () => import('@/pages/Search/Search'),
  cart: () => import('@/pages/Cart/Cart'),
  wishlist: () => import('@/pages/Wishlist/Wishlist'),
  account: () => import('@/pages/Account/Account'),
  orders: () => import('@/pages/Orders/Orders'),
  about: () => import('@/pages/About/About'),
  notFound: () => import('@/pages/NotFound/NotFound'),
};

const Category = lazy(loaders.category);
const Products = lazy(loaders.products);
const ProductDetails = lazy(loaders.productDetails);
const Search = lazy(loaders.search);
const Cart = lazy(loaders.cart);
const Wishlist = lazy(loaders.wishlist);
const Account = lazy(loaders.account);
const Orders = lazy(loaders.orders);
const About = lazy(loaders.about);
const NotFound = lazy(loaders.notFound);

/**
 * Downloads every route chunk once the browser is idle after first paint, so
 * later navigations render instantly instead of showing a loading skeleton.
 */
export function prefetchRoutes() {
  const run = () => Object.values(loaders).forEach((load) => load().catch(() => {}));
  if ('requestIdleCallback' in window) window.requestIdleCallback(run, { timeout: 2500 });
  else setTimeout(run, 1200);
}

export const router = createBrowserRouter([
  {
    element: <MainLayout />,
    children: [
      { path: '/', element: <Navigate to="/category/women-ethnic" replace /> },
      { path: '/category/:category', element: <Category /> },
      { path: '/products', element: <Products /> },
      {
        path: '/product/:id',
        element: (
          <Suspense fallback={<LoadingProduct />}>
            <ProductDetails />
          </Suspense>
        ),
      },
      { path: '/search', element: <Search /> },
      { path: '/cart', element: <Cart /> },
      { path: '/wishlist', element: <Wishlist /> },
      { path: '/account', element: <Account /> },
      { path: '/orders', element: <Orders /> },
      { path: '/app-info', element: <About /> },
      { path: '*', element: <NotFound /> },
    ],
  },
], { basename: '/meesho' });

import { useMemo } from 'react';
import HeroBanner from '@/components/HeroBanner/HeroBanner';
import CategoryStrip from '@/components/CategoryStrip/CategoryStrip';
import UspStrip from '@/components/UspStrip/UspStrip';
import ProductRail from '@/components/ProductRail/ProductRail';
import ProductListing from '@/components/ProductListing/ProductListing';
import RecentlyViewed from '@/components/RecentlyViewed/RecentlyViewed';
import { products } from '@/data/products';
import { shuffleProducts } from '@/utils/catalog';
import { isWomensClothingProduct } from '@/utils/trustedBadge';
import { usePageMeta } from '@/hooks/usePageMeta';

function prioritizeWomensClothing(list) {
  return [
    ...shuffleProducts(list.filter(isWomensClothingProduct)),
    ...shuffleProducts(list.filter((product) => !isWomensClothingProduct(product))),
  ];
}

export default function Home() {
  usePageMeta(null);

  const trending = useMemo(() => prioritizeWomensClothing(products.filter((p) => p.badge)).slice(0, 10), []);
  const productsForYou = useMemo(() => prioritizeWomensClothing(products), []);

  return (
    <div className="container-app mt-0 space-y-8 pt-0 pb-3 sm:space-y-10 sm:pb-5">
      <h1 className="sr-only">Bazario — online shopping at the lowest prices</h1>

      <div className="!mt-0 flex flex-col gap-4 sm:gap-6">
        <div className="relative left-1/2 order-2 mt-0 w-screen -translate-x-1/2 p-0 lg:order-1">
          <HeroBanner />
        </div>
        <div className="order-1 pt-2 lg:order-2 lg:pt-0">
          <CategoryStrip />
        </div>
        <div className="order-3">
          <UspStrip />
        </div>
      </div>

      <ProductRail title="Trending Now" products={trending} to="/products?sort=rating" />
      <RecentlyViewed />

      <section id="products-for-you" className="scroll-mt-32">
        <ProductListing
          products={productsForYou}
          showFilters={false}
          heading={<h2 className="section-title">Products For You</h2>}
        />
      </section>
    </div>
  );
}

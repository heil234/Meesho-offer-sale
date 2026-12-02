import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import CategoryStrip from '@/components/CategoryStrip/CategoryStrip';
import ProductListing from '@/components/ProductListing/ProductListing';
import { products } from '@/data/products';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Products() {
  usePageMeta('All Products', 'Browse every product on Bazario — filter by category, price, rating and discount.');

  return (
    <div className="container-app space-y-5 py-4 sm:py-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'All Products' }]} />
      <CategoryStrip />
      <ProductListing products={products} showFilters={false} heading={<h1 className="section-title">All Products</h1>} />
    </div>
  );
}

import { useMemo } from 'react';
import { useParams } from 'react-router-dom';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import ProductListing from '@/components/ProductListing/ProductListing';
import NotFound from '@/pages/NotFound/NotFound';
import { categoryById } from '@/data/categories';
import { productsByCategory } from '@/data/products';
import { usePageMeta } from '@/hooks/usePageMeta';

export default function Category() {
  const { category: categoryId } = useParams();
  const category = categoryById[categoryId];
  const items = useMemo(() => (category ? productsByCategory(category.id) : []), [category]);

  usePageMeta(
    category ? `${category.name} — Shop Online at Lowest Prices` : 'Category not found',
    category ? `Shop ${category.name.toLowerCase()} online at Bazario. ${items.length}+ styles with free delivery.` : undefined,
  );

  if (!category) return <NotFound />;

  return (
    <div className="container-app py-4 sm:py-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Categories', to: '/products' }, { label: category.name }]} />

      <div className="mt-3 flex items-center gap-4 overflow-hidden rounded-2xl bg-gradient-to-r from-primary-soft to-secondary-soft p-4 sm:p-6">
        <img src={category.image} alt="" width="96" height="96" className="h-16 w-16 shrink-0 rounded-full border-4 border-white shadow-card sm:h-24 sm:w-24" />
        <div className="min-w-0">
          <h1 className="text-xl font-extrabold text-ink sm:text-3xl">{category.name}</h1>
          <p className="mt-1 text-sm text-ink-muted">
            {category.id === 'men' ? `${items.length} men's clothing styles · Lowest prices · Free delivery` : 'Lowest prices · Free delivery'}
          </p>
        </div>
      </div>

      <div className="mt-5">
        <ProductListing
          products={items}
          showFilters={false}
          showSort={false}
          heading={<h2 className="section-title">All {category.id === 'men' ? "Men's Clothing" : category.name}</h2>}
        />
      </div>
    </div>
  );
}

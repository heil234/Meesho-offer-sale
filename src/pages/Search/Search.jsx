import { useMemo } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search as SearchIcon, SearchX } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import ProductListing from '@/components/ProductListing/ProductListing';
import ProductRail from '@/components/ProductRail/ProductRail';
import EmptyState from '@/components/EmptyState/EmptyState';
import CategoryStrip from '@/components/CategoryStrip/CategoryStrip';
import { products } from '@/data/products';
import { searchProducts, shuffleProducts } from '@/utils/catalog';
import { usePageMeta } from '@/hooks/usePageMeta';

const SUGGESTIONS = ['Kurti', 'Saree', 'Jeans', 'Earrings', 'Watch', 'Backpack'];

function SuggestionChips() {
  return (
    <ul className="mt-5 flex flex-wrap justify-center gap-2">
      {SUGGESTIONS.map((s) => (
        <li key={s}>
          <Link to={`/search?q=${encodeURIComponent(s)}`} className="chip">
            {s}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function Search() {
  const [params] = useSearchParams();
  const query = (params.get('q') ?? '').trim();
  const results = useMemo(() => shuffleProducts(searchProducts(query)), [query]);
  const popular = useMemo(() => shuffleProducts(products).slice(0, 10), []);

  usePageMeta(query ? `Search results for “${query}”` : 'Search', `Find ${query || 'products'} at the lowest prices on Bazario.`);

  return (
    <div className="container-app space-y-6 py-4 sm:py-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: query ? `Search: ${query}` : 'Search' }]} />

      {!query ? (
        <>
          <EmptyState icon={SearchIcon} title="What are you looking for?" message="Search for kurtis, sarees, earbuds, bags and more.">
            <SuggestionChips />
          </EmptyState>
          <CategoryStrip />
        </>
      ) : results.length === 0 ? (
        <>
          <EmptyState
            icon={SearchX}
            title={`No results for “${query}”`}
            message="Check the spelling or try a more general term. Here are some popular searches:"
          >
            <SuggestionChips />
          </EmptyState>
          <ProductRail title="Popular Right Now" products={popular} to="/products" />
        </>
      ) : (
        <ProductListing
          products={results}
          showCategoryFilter
          heading={
            <h1 className="section-title">
              Results for <span className="text-primary">“{query}”</span>
            </h1>
          }
        />
      )}
    </div>
  );
}

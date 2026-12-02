import { useMemo } from 'react';
import { SearchX } from 'lucide-react';
import ProductGrid from '@/components/ProductGrid/ProductGrid';
import FilterPanel from '@/components/FilterPanel/FilterPanel';
import EmptyState from '@/components/EmptyState/EmptyState';
import ActiveFilterChips from './ActiveFilterChips';
import SortSelect from './SortSelect';
import MobileListingBar from './MobileListingBar';
import { useListingParams } from '@/hooks/useListingParams';
import { EMPTY_FILTERS, applyFilters, countActiveFilters, sortProducts } from '@/utils/catalog';

/**
 * Full listing experience: filters (sidebar on desktop, sheet on mobile),
 * sorting, active-filter chips and empty states.
 */
export default function ProductListing({ products, heading, showCategoryFilter = false, showFilters = true, showSort = true, emptyState }) {
  const { filters, sort, setFilters, setSort } = useListingParams();

  const results = useMemo(() => sortProducts(applyFilters(products, filters), sort), [products, filters, sort]);
  const hasFilters = countActiveFilters(filters) > 0;

  return (
    <div className={showFilters ? 'lg:grid lg:grid-cols-[256px_1fr] lg:gap-6 xl:gap-8' : ''}>
      {showFilters && <aside className="hidden lg:block" aria-label="Product filters">
        <div className="sticky top-[132px] max-h-[calc(100vh-148px)] overflow-y-auto rounded-card border border-line bg-white">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-base font-extrabold text-ink">Filters</h2>
            {hasFilters && (
              <button type="button" className="rounded text-xs font-bold text-primary hover:underline" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear all
              </button>
            )}
          </div>
          <FilterPanel filters={filters} onChange={setFilters} showCategories={showCategoryFilter} />
        </div>
      </aside>}

      <section aria-label="Products" className="min-w-0">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            {heading}
            <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
              Showing <strong className="text-ink">{results.length}</strong> of {products.length} products
            </p>
          </div>
          {showSort && <div className="hidden lg:block">
            <SortSelect value={sort} onChange={setSort} />
          </div>}
        </div>

        {showFilters && <MobileListingBar
            filters={filters}
            onFiltersChange={setFilters}
            sort={sort}
            onSortChange={setSort}
            showCategories={showCategoryFilter}
          />}

        {showFilters && <div className="my-3">
          <ActiveFilterChips filters={filters} onChange={setFilters} />
        </div>}

        {results.length === 0 ? (
          hasFilters ? (
            <EmptyState icon={SearchX} title="No products match these filters" message="Try removing a filter or two to see more products.">
              <button type="button" className="btn-primary mt-6 min-w-[200px]" onClick={() => setFilters(EMPTY_FILTERS)}>
                Clear all filters
              </button>
            </EmptyState>
          ) : (
            emptyState
          )
        ) : (
          <ProductGrid products={results} layout="sidebar" />
        )}
      </section>
    </div>
  );
}

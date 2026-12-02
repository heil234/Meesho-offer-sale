import { useState } from 'react';
import { ArrowUpDown, Check, SlidersHorizontal } from 'lucide-react';
import Sheet from '@/components/Sheet/Sheet';
import FilterPanel from '@/components/FilterPanel/FilterPanel';
import { EMPTY_FILTERS, SORT_OPTIONS, countActiveFilters } from '@/utils/catalog';

/** Sticky Sort / Filter bar with bottom sheets for screens below `lg`. */
export default function MobileListingBar({ filters, onFiltersChange, sort, onSortChange, showCategories }) {
  const [panel, setPanel] = useState(null);
  const active = countActiveFilters(filters);
  const close = () => setPanel(null);
  const sortLabel = SORT_OPTIONS.find((o) => o.value === sort)?.label;

  return (
    <>
      <div className="sticky top-[106px] z-30 -mx-4 grid grid-cols-2 divide-x divide-line border-y border-line bg-white sm:-mx-6 md:top-[113px] lg:hidden">
        <button type="button" onClick={() => setPanel('sort')} className="flex h-12 min-w-0 items-center justify-center gap-2 px-2 text-sm font-bold text-ink">
          <ArrowUpDown className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="truncate">{sort === 'relevance' ? 'Sort' : sortLabel}</span>
        </button>
        <button type="button" onClick={() => setPanel('filter')} className="flex h-12 items-center justify-center gap-2 text-sm font-bold text-ink">
          <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          Filter
        </button>
      </div>

      <Sheet open={panel === 'sort'} onClose={close} title="Sort by">
        <ul className="py-2">
          {SORT_OPTIONS.map((o) => (
            <li key={o.value}>
              <button
                type="button"
                onClick={() => {
                  onSortChange(o.value);
                  close();
                }}
                className={`flex w-full items-center justify-between px-4 py-3.5 text-left text-sm ${sort === o.value ? 'font-extrabold text-primary' : 'text-ink'}`}
                aria-pressed={sort === o.value}
              >
                {o.label}
                {sort === o.value && <Check className="h-4 w-4" aria-hidden="true" />}
              </button>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet
        open={panel === 'filter'}
        onClose={close}
        title="Filters"
        footer={
          <div className="flex gap-3">
            <button type="button" className="btn-outline flex-1" onClick={() => onFiltersChange(EMPTY_FILTERS)} disabled={!active}>
              Clear all
            </button>
            <button type="button" className="btn-primary flex-1" onClick={close}>
              Show products
            </button>
          </div>
        }
      >
        <FilterPanel filters={filters} onChange={onFiltersChange} showCategories={showCategories} />
      </Sheet>
    </>
  );
}

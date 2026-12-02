import { X } from 'lucide-react';
import { categoryById } from '@/data/categories';
import { EMPTY_FILTERS, PRICE_RANGES } from '@/utils/catalog';

/** Removable chips summarising the active filters. */
export default function ActiveFilterChips({ filters, onChange }) {
  const chips = [
    ...filters.categories.map((id) => ({
      key: `c-${id}`,
      label: categoryById[id]?.name ?? id,
      remove: () => onChange({ ...filters, categories: filters.categories.filter((c) => c !== id) }),
    })),
    ...filters.prices.map((id) => ({
      key: `p-${id}`,
      label: PRICE_RANGES.find((r) => r.id === id)?.label ?? id,
      remove: () => onChange({ ...filters, prices: filters.prices.filter((p) => p !== id) }),
    })),
    filters.rating && { key: 'r', label: `${filters.rating}★ & above`, remove: () => onChange({ ...filters, rating: null }) },
    filters.discount && { key: 'd', label: `${filters.discount}%+ off`, remove: () => onChange({ ...filters, discount: null }) },
    filters.freeDelivery && { key: 'f', label: 'Free Delivery', remove: () => onChange({ ...filters, freeDelivery: false }) },
  ].filter(Boolean);

  if (!chips.length) return null;

  return (
    <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
      {chips.map((c) => (
        <button key={c.key} type="button" onClick={c.remove} className="chip chip-active shrink-0 pr-2.5" aria-label={`Remove filter ${c.label}`}>
          {c.label}
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      ))}
      <button type="button" onClick={() => onChange(EMPTY_FILTERS)} className="chip shrink-0 border-transparent text-primary">
        Clear all
      </button>
    </div>
  );
}

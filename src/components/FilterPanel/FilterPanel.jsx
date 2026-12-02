import { Check } from 'lucide-react';
import { categories } from '@/data/categories';
import { DISCOUNT_OPTIONS, PRICE_RANGES, RATING_OPTIONS } from '@/utils/catalog';

function FilterGroup({ title, children }) {
  return (
    <fieldset className="border-b border-line px-4 py-4 last:border-b-0">
      <legend className="float-left mb-3 w-full text-sm font-extrabold text-ink">{title}</legend>
      <div className="clear-both space-y-1">{children}</div>
    </fieldset>
  );
}

function Option({ type, checked, onChange, label, name }) {
  return (
    <label className="group flex min-h-[36px] cursor-pointer items-center gap-3 rounded-md text-sm text-ink-muted hover:text-ink">
      <input type={type} name={name} checked={checked} onChange={onChange} className="peer sr-only" />
      <span
        className={`flex h-[18px] w-[18px] shrink-0 items-center justify-center border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-primary peer-focus-visible:ring-offset-1 ${
          type === 'radio' ? 'rounded-full' : 'rounded'
        } ${checked ? 'border-primary bg-primary text-white' : 'border-line bg-white group-hover:border-ink-subtle'}`}
        aria-hidden="true"
      >
        {checked && (type === 'radio' ? <span className="h-1.5 w-1.5 rounded-full bg-white" /> : <Check className="h-3 w-3" strokeWidth={3.5} />)}
      </span>
      <span className={`flex-1 ${checked ? 'font-bold text-ink' : ''}`}>{label}</span>
    </label>
  );
}

const toggleIn = (arr, value) => (arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value]);

/** Filter controls shared by the desktop sidebar and the mobile filter sheet. */
export default function FilterPanel({ filters, onChange, showCategories }) {
  const set = (patch) => onChange({ ...filters, ...patch });

  return (
    <div>
      {showCategories && (
        <FilterGroup title="Category">
          {categories.map((c) => (
            <Option
              key={c.id}
              type="checkbox"
              label={c.name}
              checked={filters.categories.includes(c.id)}
              onChange={() => set({ categories: toggleIn(filters.categories, c.id) })}
            />
          ))}
        </FilterGroup>
      )}

      <FilterGroup title="Price">
        {PRICE_RANGES.map((r) => (
          <Option key={r.id} type="checkbox" label={r.label} checked={filters.prices.includes(r.id)} onChange={() => set({ prices: toggleIn(filters.prices, r.id) })} />
        ))}
      </FilterGroup>

      <FilterGroup title="Rating">
        {RATING_OPTIONS.map((r) => (
          <Option
            key={r}
            type="radio"
            name="rating"
            label={`${r.toFixed(1)} ★ & above`}
            checked={filters.rating === r}
            onChange={() => set({ rating: filters.rating === r ? null : r })}
          />
        ))}
        {filters.rating && (
          <button type="button" className="rounded text-xs font-bold text-primary hover:underline" onClick={() => set({ rating: null })}>
            Clear rating
          </button>
        )}
      </FilterGroup>

      <FilterGroup title="Discount">
        {DISCOUNT_OPTIONS.map((d) => (
          <Option
            key={d}
            type="radio"
            name="discount"
            label={`${d}% or more`}
            checked={filters.discount === d}
            onChange={() => set({ discount: filters.discount === d ? null : d })}
          />
        ))}
        {filters.discount && (
          <button type="button" className="rounded text-xs font-bold text-primary hover:underline" onClick={() => set({ discount: null })}>
            Clear discount
          </button>
        )}
      </FilterGroup>

      <FilterGroup title="Delivery">
        <Option type="checkbox" label="Free Delivery only" checked={filters.freeDelivery} onChange={() => set({ freeDelivery: !filters.freeDelivery })} />
      </FilterGroup>
    </div>
  );
}

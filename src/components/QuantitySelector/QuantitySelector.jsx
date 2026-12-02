import { Minus, Plus } from 'lucide-react';

export default function QuantitySelector({ value, onChange, min = 1, max = 10, label = 'Quantity', size = 'md' }) {
  const btn = size === 'sm' ? 'h-8 w-8' : 'h-10 w-10';
  return (
    <div role="group" aria-label={label} className="inline-flex items-center rounded-lg border border-line bg-white">
      <button
        type="button"
        className={`${btn} inline-flex items-center justify-center rounded-l-lg text-ink transition hover:bg-surface-muted disabled:opacity-40`}
        onClick={() => onChange(value - 1)}
        disabled={value <= min}
        aria-label="Decrease quantity"
      >
        <Minus className="h-4 w-4" aria-hidden="true" />
      </button>
      <output aria-live="polite" className={`min-w-[2.25rem] text-center font-bold ${size === 'sm' ? 'text-sm' : 'text-base'}`}>
        {value}
      </output>
      <button
        type="button"
        className={`${btn} inline-flex items-center justify-center rounded-r-lg text-ink transition hover:bg-surface-muted disabled:opacity-40`}
        onClick={() => onChange(value + 1)}
        disabled={value >= max}
        aria-label="Increase quantity"
      >
        <Plus className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  );
}

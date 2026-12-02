import { forwardRef } from 'react';

const SizeSelector = forwardRef(function SizeSelector({ sizes, value, onChange, error }, ref) {
  return (
    <div ref={ref} className="scroll-mt-40">
      <div role="radiogroup" aria-label="Select size" aria-invalid={!!error} className="flex flex-wrap gap-2">
        {sizes.map((s) => (
          <button
            key={s}
            type="button"
            role="radio"
            aria-checked={value === s}
            onClick={() => onChange(s)}
            className={`min-h-[40px] min-w-[52px] rounded-full border px-4 text-sm font-bold transition ${
              value === s ? 'border-primary bg-primary-soft text-primary' : 'border-line text-ink hover:border-ink'
            }`}
          >
            {s}
          </button>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-2 text-sm font-semibold text-error">
          {error}
        </p>
      )}
    </div>
  );
});

export default SizeSelector;

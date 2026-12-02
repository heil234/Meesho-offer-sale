import { Store } from 'lucide-react';

/** Product description, specifications and seller information. */
export default function ProductInfoSections({ product }) {
  const seller = product.specs.find((s) => s.label === 'Sold By')?.value;
  return (
    <>
      <section className="card p-4 sm:p-5" aria-labelledby="details-title">
        <h2 id="details-title" className="text-base font-extrabold text-ink">
          Product Details
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-muted">{product.description}</p>
        <dl className="mt-4 grid grid-cols-1 gap-x-6 gap-y-3 text-sm xs:grid-cols-2">
          {product.specs.map((s) => (
            <div key={s.label}>
              <dt className="text-xs text-ink-subtle">{s.label}</dt>
              <dd className="font-semibold text-ink">{s.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="card flex items-center gap-3 p-4 sm:p-5" aria-label="Seller information">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-soft">
          <Store className="h-5 w-5 text-primary" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="text-xs text-ink-subtle">Sold by</p>
          <p className="truncate text-sm font-extrabold text-ink">{seller}</p>
        </div>
        <div className="flex gap-4 text-center text-xs">
          <p>
            <span className="block text-sm font-extrabold text-ink">4.1★</span>
            <span className="text-ink-subtle">Rating</span>
          </p>
          <p>
            <span className="block text-sm font-extrabold text-ink">2.4k</span>
            <span className="text-ink-subtle">Followers</span>
          </p>
        </div>
      </section>
    </>
  );
}

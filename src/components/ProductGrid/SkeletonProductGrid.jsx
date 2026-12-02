export function SkeletonProductCard() {
  return (
    <div className="overflow-hidden rounded-card border border-line bg-surface" aria-hidden="true">
      <div className="skeleton aspect-[4/5]" />
      <div className="space-y-2.5 p-3">
        <div className="skeleton h-3.5 w-4/5 rounded" />
        <div className="skeleton h-3 w-1/2 rounded" />
        <div className="skeleton h-5 w-2/3 rounded" />
        <div className="skeleton h-4 w-1/3 rounded-full" />
        <div className="skeleton h-5 w-1/2 rounded-full" />
      </div>
    </div>
  );
}

export function SkeletonProductGrid({ count = 8, columns }) {
  return (
    <div role="status" aria-label="Loading products" className={`grid gap-2 sm:gap-4 ${columns}`}>
      {Array.from({ length: count }, (_, i) => (
        <SkeletonProductCard key={i} />
      ))}
    </div>
  );
}

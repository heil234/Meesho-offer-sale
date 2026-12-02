/** Skeleton for the product detail page. */
export default function LoadingProduct() {
  return (
    <div className="container-app py-3 sm:py-5" role="status" aria-label="Loading product">
      <div className="skeleton h-4 w-64 max-w-full rounded" />
      <div className="mt-3 grid gap-5 md:grid-cols-2 md:gap-8 lg:grid-cols-[5fr_6fr] lg:gap-10">
        <div className="flex gap-3">
          <div className="hidden w-[72px] shrink-0 flex-col gap-2 md:flex">
            {[0, 1, 2].map((i) => (
              <div key={i} className="skeleton aspect-[4/5] rounded-lg" />
            ))}
          </div>
          <div className="skeleton aspect-[4/5] flex-1 rounded-card" />
        </div>
        <div className="space-y-4">
          <div className="card space-y-3 p-5">
            <div className="skeleton h-5 w-4/5 rounded" />
            <div className="skeleton h-8 w-1/2 rounded" />
            <div className="skeleton h-6 w-1/3 rounded-full" />
          </div>
          <div className="card space-y-3 p-5">
            <div className="skeleton h-5 w-28 rounded" />
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((i) => (
                <div key={i} className="skeleton h-10 w-14 rounded-full" />
              ))}
            </div>
          </div>
          <div className="card space-y-2 p-5">
            <div className="skeleton h-4 w-full rounded" />
            <div className="skeleton h-4 w-11/12 rounded" />
            <div className="skeleton h-4 w-3/4 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}

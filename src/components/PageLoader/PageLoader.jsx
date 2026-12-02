import { SkeletonProductGrid } from '@/components/ProductGrid/SkeletonProductGrid';

/** Route-level skeleton shown while a lazily loaded page chunk downloads. */
export default function PageLoader() {
  return (
    <div className="container-app py-6">
      <div className="skeleton mb-5 h-7 w-56 rounded" aria-hidden="true" />
      <SkeletonProductGrid count={8} columns="grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5" />
    </div>
  );
}

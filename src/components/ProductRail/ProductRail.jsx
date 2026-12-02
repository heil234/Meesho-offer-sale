import ProductCard from '@/components/ProductCard/ProductCard';
import SectionHeader from '@/components/SectionHeader/SectionHeader';

/** Horizontally scrollable product row (snaps on touch), used for related/recent products. */
export default function ProductRail({ title, products, to }) {
  if (!products.length) return null;
  return (
    <section>
      <SectionHeader title={title} to={to} />
      <ul className="scrollbar-none -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-2 sm:-mx-6 sm:gap-4 sm:px-6 lg:mx-0 lg:px-0">
        {products.map((p) => (
          <li key={p.id} className="w-[46%] shrink-0 snap-start xs:w-[42%] sm:w-[30%] lg:w-[calc((100%-4rem)/5)]">
            <ProductCard product={p} />
          </li>
        ))}
      </ul>
    </section>
  );
}

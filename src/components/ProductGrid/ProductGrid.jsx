import ProductCard from '@/components/ProductCard/ProductCard';

const COLUMNS = {
  default: 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5',
  sidebar: 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-4',
};

/** Responsive product grid: 2 cols mobile, 3 tablet, 4–5 desktop. */
export default function ProductGrid({ products, layout = 'default' }) {
  return (
    <ul className={`grid gap-2 sm:gap-4 ${COLUMNS[layout]}`}>
      {products.map((p, i) => (
        <li key={p.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(i, 6) * 15}ms` }}>
          <ProductCard product={p} priority={i < 4} />
        </li>
      ))}
    </ul>
  );
}

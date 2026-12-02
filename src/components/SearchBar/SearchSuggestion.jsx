import Rating from '@/components/Rating/Rating';
import ProductImage from '@/components/ProductImage/ProductImage';
import { formatPrice } from '@/utils/format';

export default function SearchSuggestion({ id, product, active, onSelect }) {
  return (
    <li
      id={id}
      role="option"
      aria-selected={active}
      onClick={onSelect}
      className={`flex cursor-pointer items-center gap-3 px-3 py-2 sm:px-4 ${active ? 'bg-surface-muted' : 'hover:bg-surface-muted'}`}
    >
      <ProductImage
        src={product.image}
        alt=""
        width="44"
        height="55"
        loading="lazy"
        className="h-[55px] w-11 shrink-0 rounded-md border border-line object-cover"
      />
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{product.title}</p>
        <p className="truncate text-xs text-ink-subtle">in {product.categoryName}</p>
        <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-sm font-extrabold text-ink">{formatPrice(product.price)}</span>
          <span className="text-xs font-bold text-success">{product.discount}% off</span>
          <Rating rating={product.rating} />
        </div>
      </div>
    </li>
  );
}

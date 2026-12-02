import { formatPrice } from '@/utils/format';

const SIZES = {
  sm: { price: 'text-lg', mrp: 'text-xs', off: 'text-xs' },
  lg: { price: 'text-[28px]', mrp: 'text-base', off: 'text-base' },
};

export default function PriceBlock({ price, originalPrice, discount, size = 'sm' }) {
  const s = SIZES[size];
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
      <span className={`font-extrabold leading-tight text-ink ${s.price}`}>{formatPrice(price)}</span>
      {originalPrice > price && (
        <>
          <span className={`text-ink-subtle line-through ${s.mrp}`}>
            <span className="sr-only">Original price </span>
            {formatPrice(originalPrice)}
          </span>
          <span className={`font-bold text-success ${s.off}`}>{discount}% off</span>
        </>
      )}
    </p>
  );
}

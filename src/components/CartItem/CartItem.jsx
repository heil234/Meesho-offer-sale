import { memo } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, Truck } from 'lucide-react';
import ProductImage from '@/components/ProductImage/ProductImage';
import QuantitySelector from '@/components/QuantitySelector/QuantitySelector';
import PriceBlock from '@/components/PriceBlock/PriceBlock';
import { CART_MAX_QTY } from '@/store/cartStore';
import { deliveryDate, formatPrice } from '@/utils/format';

function CartItem({ line, onQtyChange, onRemove, onMoveToWishlist }) {
  const { product, qty, size } = line;
  return (
    <li className="flex gap-3 p-3 sm:gap-4 sm:p-4">
      <Link to={`/product/${product.id}`} className="shrink-0 rounded-lg">
        <ProductImage
          src={product.image}
          alt={product.title}
          width="96"
          height="120"
          loading="lazy"
          className="aspect-[4/5] w-[84px] rounded-lg border border-line object-cover sm:w-24"
        />
      </Link>

      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <div className="flex items-start justify-between gap-2">
          <Link to={`/product/${product.id}`} className="line-clamp-2 rounded text-sm font-semibold text-ink hover:text-primary sm:text-[15px]">
            {product.title}
          </Link>
          <p className="hidden shrink-0 text-base font-extrabold text-ink sm:block">{formatPrice(product.price * qty)}</p>
        </div>
        {size && <p className="text-xs text-ink-muted">Size: <span className="font-bold text-ink">{size}</span></p>}
        <PriceBlock price={product.price} originalPrice={product.originalPrice} discount={product.discount} />
        <p className="flex items-center gap-1.5 text-xs text-ink-muted">
          <Truck className="h-3.5 w-3.5" aria-hidden="true" /> Delivery by {deliveryDate(product.deliveryDays)}
        </p>

        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-2">
          <QuantitySelector
            value={qty}
            max={CART_MAX_QTY}
            size="sm"
            label={`Quantity for ${product.title}`}
            onChange={(q) => onQtyChange(line.key, q)}
          />
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => onMoveToWishlist(line)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-bold text-ink-muted hover:bg-surface-muted hover:text-primary"
            >
              <Heart className="h-4 w-4" aria-hidden="true" />
              <span className="hidden xs:inline">Move to</span> Wishlist
            </button>
            <button
              type="button"
              onClick={() => onRemove(line)}
              className="inline-flex min-h-[36px] items-center gap-1 rounded-md px-2 text-xs font-bold text-ink-muted hover:bg-error-soft hover:text-error"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          </div>
        </div>
      </div>
    </li>
  );
}

export default memo(CartItem);

import { useId, useState } from 'react';
import { ShoppingCart } from 'lucide-react';
import ProductCard from '@/components/ProductCard/ProductCard';
import { useWishlistStore } from '@/store/wishlistStore';
import { useCartActions } from '@/hooks/useCartActions';

/** Wishlist product card with a size picker (when needed) and "Move to Cart". */
export default function WishlistItem({ product }) {
  const selectId = useId();
  const remove = useWishlistStore((s) => s.remove);
  const { addToCart } = useCartActions();
  const needsSize = product.sizes.length > 1;
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : '');
  const [error, setError] = useState(false);

  const moveToCart = () => {
    if (needsSize && !size) {
      setError(true);
      return;
    }
    addToCart(product, size || null);
    remove(product.id);
  };

  return (
    <li className="flex flex-col gap-2 animate-fade-up">
      <div className="flex-1">
        <ProductCard product={product} />
      </div>
      {needsSize && (
        <div>
          <label htmlFor={selectId} className="sr-only">
            Size for {product.title}
          </label>
          <select
            id={selectId}
            value={size}
            onChange={(e) => {
              setSize(e.target.value);
              setError(false);
            }}
            aria-invalid={error}
            className={`h-10 w-full cursor-pointer rounded-lg border bg-white px-2 text-sm font-semibold text-ink ${error ? 'border-error' : 'border-line'}`}
          >
            <option value="">Select size</option>
            {product.sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          {error && (
            <p role="alert" className="mt-1 text-xs font-semibold text-error">
              Choose a size first
            </p>
          )}
        </div>
      )}
      <button type="button" onClick={moveToCart} className="btn-primary btn-sm min-h-[40px] w-full">
        <ShoppingCart className="h-4 w-4" aria-hidden="true" /> Move to Cart
      </button>
    </li>
  );
}

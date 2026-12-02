import { memo } from 'react';
import { Link } from 'react-router-dom';
import ProductImage from '@/components/ProductImage/ProductImage';
import Rating from '@/components/Rating/Rating';
import PriceBlock from '@/components/PriceBlock/PriceBlock';
import WishlistButton from '@/components/WishlistButton/WishlistButton';
import { showsTrustedBadge } from '@/utils/trustedBadge';

function ProductCard({ product, priority = false }) {
  const trusted = showsTrustedBadge(product);
  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-card border border-line bg-surface transition duration-200 hover:shadow-lift md:hover:-translate-y-0.5">
      <Link to={`/product/${product.id}`} className="flex h-full flex-col rounded-card focus-visible:ring-inset">
        <div className="relative aspect-[4/5] overflow-hidden bg-surface-muted">
          <ProductImage
            src={product.image}
            alt={product.title}
            width="400"
            height="500"
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover transition duration-300 md:group-hover:scale-[1.04]"
          />
          {product.badge && (
            <span className="absolute left-2 top-2 rounded bg-white/95 px-1.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-primary shadow-sm sm:text-[11px]">
              {product.badge}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1.5 p-2.5 sm:p-3">
          <h3 className="truncate text-sm font-semibold text-ink-muted sm:text-[15px]">{product.title}</h3>
          <p className="-mt-1 truncate text-xs text-ink-subtle">{product.shortDescription}</p>
          <PriceBlock price={product.price} originalPrice={product.originalPrice} discount={product.discount} />
          {product.offerText && (
            <span className="w-fit rounded-full bg-[#dcf7ed] px-2 py-0.5 text-[11px] font-semibold text-[#079669] sm:text-xs">
              {product.offerText}
            </span>
          )}
          <span
            className={`w-fit rounded-full px-2 py-0.5 text-[11px] font-semibold sm:text-xs ${
              product.freeDelivery ? 'bg-surface-muted text-ink-muted' : 'bg-warning-soft text-warning'
            }`}
          >
            {product.freeDelivery ? 'Free Delivery' : '₹49 Delivery'}
          </span>
          <div className="mt-auto pt-1">
            <div className="flex min-w-0 items-center justify-between gap-1">
              <div className="min-w-0 flex-1">
                <Rating rating={product.rating} reviews={product.reviews} />
              </div>
              {trusted && (
                <img
                  src="/assets/meesho-trusted.png"
                  alt="Meesho Trusted"
                  width="72"
                  height="20"
                  loading="lazy"
                  className="h-5 w-[62px] max-w-[34%] shrink-0 object-contain"
                />
              )}
            </div>
          </div>
        </div>
      </Link>

      <WishlistButton product={product} className="absolute right-2 top-2" />
    </article>
  );
}

export default memo(ProductCard);

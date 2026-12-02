import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { PackageSearch, ShoppingCart, Zap } from 'lucide-react';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import ProductGallery from '@/components/ProductGallery/ProductGallery';
import Rating from '@/components/Rating/Rating';
import PriceBlock from '@/components/PriceBlock/PriceBlock';
import SizeSelector from '@/components/SizeSelector/SizeSelector';
import QuantitySelector from '@/components/QuantitySelector/QuantitySelector';
import DeliveryCheck from '@/components/DeliveryCheck/DeliveryCheck';
import ReviewsSection from '@/components/ReviewsSection/ReviewsSection';
import ProductRail from '@/components/ProductRail/ProductRail';
import RecentlyViewed from '@/components/RecentlyViewed/RecentlyViewed';
import EmptyState from '@/components/EmptyState/EmptyState';
import ProductInfoSections from './ProductInfoSections';
import { productById, productsByCategory } from '@/data/products';
import { CART_MAX_QTY } from '@/store/cartStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useCartActions } from '@/hooks/useCartActions';
import { usePageMeta } from '@/hooks/usePageMeta';
import { showsTrustedBadge } from '@/utils/trustedBadge';

export default function ProductDetails() {
  const { id } = useParams();
  const product = productById[id];

  usePageMeta(
    product ? product.title : 'Product not found',
    product ? `Buy ${product.title} online at ₹${product.price} (${product.discount}% off). ${product.description.slice(0, 90)}…` : undefined,
  );

  if (!product) {
    return (
      <div className="container-app">
        <EmptyState icon={PackageSearch} title="Product not found" message="This product may have been removed or the link is incorrect." actionLabel="Browse all products" actionTo="/products" />
      </div>
    );
  }
  // Keyed so size/quantity state resets when navigating between products.
  return <ProductView key={product.id} product={product} />;
}

function ProductView({ product }) {
  const navigate = useNavigate();
  const { addToCart } = useCartActions();
  const addRecentlyViewed = usePreferencesStore((s) => s.addRecentlyViewed);
  const sizeRef = useRef(null);

  const needsSize = product.sizes.length > 1;
  const [size, setSize] = useState(product.sizes.length === 1 ? product.sizes[0] : null);
  const [qty, setQty] = useState(1);
  const [sizeError, setSizeError] = useState(null);

  const related = useMemo(() => productsByCategory(product.category).filter((p) => p.id !== product.id), [product]);

  useEffect(() => {
    addRecentlyViewed(product.id);
  }, [product.id, addRecentlyViewed]);

  const ensureSize = () => {
    if (needsSize && !size) {
      setSizeError('Please select a size to continue');
      sizeRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return false;
    }
    return true;
  };

  const handleAdd = () => ensureSize() && addToCart(product, size, qty);
  const handleBuy = () => {
    if (!ensureSize()) return;
    addToCart(product, size, qty);
    navigate('/cart');
  };

  return (
    <div className="pb-[76px] md:pb-0">
      <div className="container-app py-3 sm:py-5">
        <Breadcrumbs
          items={[
            { label: 'Home', to: '/' },
            { label: product.categoryName, to: `/category/${product.category}` },
            { label: product.title },
          ]}
        />

        <div className="mt-3 grid gap-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] md:gap-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-10">
          <div className="-mx-4 sm:mx-0 md:sticky md:top-[132px] md:self-start">
            <ProductGallery images={product.images} title={product.title} product={product} />
          </div>

          <div className="min-w-0 space-y-4">
            <section className="card p-4 sm:p-5" aria-labelledby="product-title">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  {product.badge && (
                    <span className="mb-2 inline-block rounded bg-primary-soft px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-primary">
                      {product.badge}
                    </span>
                  )}
                  <h1 id="product-title" className="text-lg font-semibold leading-snug text-ink-muted sm:text-xl">
                    {product.title}
                  </h1>
                </div>
              </div>
              <div className="mt-3">
                <PriceBlock price={product.price} originalPrice={product.originalPrice} discount={product.discount} size="lg" />
                <p className="mt-0.5 text-xs text-ink-subtle">Inclusive of all taxes</p>
              </div>
              <div className="mt-3 flex flex-wrap items-center gap-2.5">
                <Rating rating={product.rating} reviews={product.reviews} size="lg" />
                {showsTrustedBadge(product) && (
                  <img
                    src="/assets/meesho-trusted.png"
                    alt="Meesho Trusted"
                    width="72"
                    height="20"
                    loading="lazy"
                    className="h-5 w-[62px] object-contain"
                  />
                )}
              </div>
              <p className={`mt-3 w-fit rounded-full px-2.5 py-1 text-xs font-bold ${product.freeDelivery ? 'bg-surface-muted text-ink-muted' : 'bg-warning-soft text-warning'}`}>
                {product.freeDelivery ? 'Free Delivery' : '₹49 Delivery charge'}
              </p>
            </section>

            {product.sizes.length > 0 && (
              <section className="card p-4 sm:p-5" aria-labelledby="size-title">
                <h2 id="size-title" className="mb-3 text-base font-extrabold text-ink">
                  Select Size
                </h2>
                <SizeSelector
                  ref={sizeRef}
                  sizes={product.sizes}
                  value={size}
                  onChange={(s) => {
                    setSize(s);
                    setSizeError(null);
                  }}
                  error={sizeError}
                />
              </section>
            )}

            <section className="card flex flex-wrap items-center justify-between gap-3 p-4 sm:p-5" aria-label="Quantity">
              <h2 className="text-base font-extrabold text-ink">Quantity</h2>
              <QuantitySelector value={qty} onChange={setQty} max={CART_MAX_QTY} />
            </section>

            <div className="hidden gap-3 md:flex">
              <button type="button" onClick={handleAdd} className="btn-outline flex-1 lg:min-h-[52px] lg:text-base">
                <ShoppingCart className="h-5 w-5" aria-hidden="true" /> Add to Cart
              </button>
              <button type="button" onClick={handleBuy} className="btn-primary flex-1 lg:min-h-[52px] lg:text-base">
                <Zap className="h-5 w-5" aria-hidden="true" /> Buy Now
              </button>
            </div>

            <section className="card p-4 sm:p-5" aria-labelledby="delivery-title">
              <h2 id="delivery-title" className="mb-3 text-base font-extrabold text-ink">
                Check Delivery
              </h2>
              <DeliveryCheck product={product} />
            </section>

            <ProductInfoSections product={product} />
            <ReviewsSection product={product} />
          </div>
        </div>

        <div className="mt-10 space-y-10">
          <ProductRail title="Similar Products" products={related} to={`/category/${product.category}`} />
          <RecentlyViewed excludeId={product.id} />
        </div>
      </div>

      {/* Sticky mobile action bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-2 gap-2 border-t border-line bg-white p-2 pb-[max(8px,env(safe-area-inset-bottom))] shadow-nav md:hidden">
        <button type="button" onClick={handleAdd} className="btn-outline">
          <ShoppingCart className="h-5 w-5" aria-hidden="true" /> Add to Cart
        </button>
        <button type="button" onClick={handleBuy} className="btn-primary">
          <Zap className="h-5 w-5" aria-hidden="true" /> Buy Now
        </button>
      </div>
    </div>
  );
}

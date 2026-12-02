import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart } from 'lucide-react';
import CartItem from '@/components/CartItem/CartItem';
import CartSummary from '@/components/CartSummary/CartSummary';
import CheckoutSheet from '@/components/Checkout/CheckoutSheet';
import EmptyState from '@/components/EmptyState/EmptyState';
import ProductRail from '@/components/ProductRail/ProductRail';
import UspStrip from '@/components/UspStrip/UspStrip';
import { useCartStore } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useToastStore } from '@/store/toastStore';
import { products } from '@/data/products';
import { computeTotals, resolveCartLines } from '@/utils/cart';
import { formatPrice } from '@/utils/format';
import { usePageMeta } from '@/hooks/usePageMeta';
import { couponTierFor, isCouponExpired } from '@/utils/coupons';

export default function Cart() {
  usePageMeta('Shopping Cart');
  const [params, setParams] = useSearchParams();
  const items = useCartStore((s) => s.items);
  const setQty = useCartStore((s) => s.setQty);
  const remove = useCartStore((s) => s.remove);
  const show = useToastStore((s) => s.show);
  const couponCodes = usePreferencesStore((s) => s.couponCodes);
  const revealedCouponCodes = usePreferencesStore((s) => s.revealedCouponCodes);
  const refreshCouponCodes = usePreferencesStore((s) => s.refreshCouponCodes);

  const [checkoutOpen, setCheckoutOpen] = useState(params.get('checkout') === '1');
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  useEffect(() => {
    refreshCouponCodes();
    const timer = window.setInterval(refreshCouponCodes, 60_000);
    return () => window.clearInterval(timer);
  }, [refreshCouponCodes]);
  const lines = useMemo(() => resolveCartLines(items), [items]);
  const baseTotals = useMemo(() => computeTotals(lines), [lines]);
  const couponTier = couponTierFor(baseTotals.subtotal);
  const couponOptions = couponCodes.filter((coupon) => !coupon.redeemed && !isCouponExpired(coupon)).map((coupon) => {
    const minimumSpend = coupon.minimumSpend ?? 500;
    const revealed = revealedCouponCodes.includes(coupon.code);
    const remainingSpend = Math.max(0, minimumSpend - baseTotals.subtotal);
    return { ...coupon, minimumSpend, revealed, remainingSpend, eligible: revealed && remainingSpend === 0 };
  });
  const activeCoupon = couponCodes.find((coupon) => coupon.code === appliedCoupon && !coupon.redeemed && !isCouponExpired(coupon));
  const validCoupon = Boolean(activeCoupon && revealedCouponCodes.includes(appliedCoupon));
  const activeCouponMinimum = activeCoupon?.minimumSpend ?? 500;
  const activeCouponPercent = activeCoupon?.percent ?? couponTier?.percent;
  const couponEligible = validCoupon && baseTotals.subtotal >= activeCouponMinimum && activeCouponPercent;
  const couponDiscount = couponEligible ? Math.round(baseTotals.subtotal * activeCouponPercent / 100) : 0;
  const totals = useMemo(() => ({ ...baseTotals, couponDiscount, total: baseTotals.total - couponDiscount }), [baseTotals, couponDiscount]);
  const suggestions = useMemo(() => {
    const inCart = new Set(items.map((i) => i.productId));
    return products.filter((p) => !inCart.has(p.id) && p.rating >= 4.2).slice(0, 10);
  }, [items]);

  const applyCoupon = (value = couponInput) => {
    const code = value.trim().toUpperCase();
    if (!code) {
      setCouponInput('');
      setAppliedCoupon('');
      setCouponMessage('');
      return;
    }
    setCouponInput(code);
    const expiredCoupon = couponCodes.find((coupon) => coupon.code === code && isCouponExpired(coupon));
    const record = couponCodes.find((coupon) => coupon.code === code && !coupon.redeemed && !isCouponExpired(coupon));
    if (expiredCoupon) {
      setAppliedCoupon('');
      setCouponMessage('This coupon has expired.');
    } else if (!record) {
      setAppliedCoupon('');
      setCouponMessage('Coupon code is invalid or has already been used.');
    } else if (!revealedCouponCodes.includes(code)) {
      setAppliedCoupon('');
      setCouponMessage('Scratch the coupon in Coupons & Vouchers to reveal it.');
    } else if (baseTotals.subtotal < (record.minimumSpend ?? 500)) {
      setAppliedCoupon('');
      setCouponMessage(`A minimum cart subtotal of ${formatPrice(record.minimumSpend ?? 500)} is required to use this coupon.`);
    } else {
      setAppliedCoupon(code);
      setCouponMessage(`${record.percent ?? couponTier?.percent}% discount applied.`);
    }
  };

  const openCheckout = useCallback(() => {
    setCheckoutOpen(true);
    const nextParams = new URLSearchParams(params);
    nextParams.set('checkout', '1');
    setParams(nextParams, { replace: true });
  }, [params, setParams]);

  const closeCheckout = useCallback(() => {
    setCheckoutOpen(false);
    const nextParams = new URLSearchParams(params);
    nextParams.delete('checkout');
    setParams(nextParams, { replace: true });
  }, [params, setParams]);

  const finishCheckoutOrder = useCallback(() => {
    const nextParams = new URLSearchParams(params);
    nextParams.delete('checkout');
    setParams(nextParams, { replace: true });
  }, [params, setParams]);

  const handleRemove = useCallback(
    (line) => {
      remove(line.key);
      show('Item removed from cart');
    },
    [remove, show],
  );

  const handleMoveToWishlist = useCallback(
    (line) => {
      const { ids, toggle } = useWishlistStore.getState();
      if (!ids.includes(line.productId)) toggle(line.productId);
      remove(line.key);
      show('Moved to wishlist', { label: 'View', to: '/wishlist' });
    },
    [remove, show],
  );

  return (
    <>
      {/* Rendered at a stable position so the success screen survives the cart being cleared. */}
      <CheckoutSheet
        open={checkoutOpen}
        onClose={closeCheckout}
        onOrderPlaced={finishCheckoutOrder}
        lines={lines}
        totals={totals}
        appliedCoupon={validCoupon ? appliedCoupon : ''}
        couponDiscount={couponDiscount}
      />
      {lines.length === 0 ? <EmptyCart suggestions={suggestions} /> : renderCart()}
    </>
  );

  function renderCart() {
    return (
    <div className="pb-[84px] md:pb-0">
      <div className="container-app py-4 sm:py-6">
        <div className="mb-4 flex items-center justify-between gap-3">
          <h1 className="section-title">
            Shopping Cart <span className="text-base font-semibold text-ink-muted">({totals.count} items)</span>
          </h1>
          <Link to="/" className="hidden items-center gap-1 rounded text-sm font-bold text-primary hover:underline sm:inline-flex">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Continue Shopping
          </Link>
        </div>

        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_380px] lg:gap-6">
          <div className="min-w-0 space-y-4">
            <section aria-label="Cart items" className="card overflow-hidden">
              <div className="hidden grid-cols-[1fr_auto] border-b border-line bg-surface-muted px-4 py-2.5 text-xs font-bold uppercase tracking-wide text-ink-subtle sm:grid">
                <span>Product</span>
                <span>Subtotal</span>
              </div>
              <ul className="divide-y divide-line">
                {lines.map((line) => (
                  <CartItem key={line.key} line={line} onQtyChange={setQty} onRemove={handleRemove} onMoveToWishlist={handleMoveToWishlist} />
                ))}
              </ul>
            </section>
            <UspStrip compact />
          </div>

          <div className="lg:sticky lg:top-[132px] lg:self-start">
            <CartSummary
              totals={totals}
              couponCode={couponInput}
              couponMessage={couponMessage}
              couponOptions={couponOptions}
              onUseCoupon={applyCoupon}
              onCouponCodeChange={(value) => {
                setCouponInput(value.toUpperCase());
                setAppliedCoupon('');
                setCouponMessage('');
              }}
              onApplyCoupon={applyCoupon}
            >
              <div className="mt-4 hidden flex-col gap-2 md:flex">
                <button type="button" className="btn-primary min-h-[50px] text-base" onClick={openCheckout}>
                  Proceed to Order
                </button>
                <Link to="/" className="btn-outline">
                  Continue Shopping
                </Link>
              </div>
            </CartSummary>
          </div>
        </div>

        <div className="mt-10">
          <ProductRail title="You May Also Like" products={suggestions} to="/products" />
        </div>
      </div>

      {/* Sticky mobile checkout bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 border-t border-line bg-white px-4 py-2.5 pb-[max(10px,env(safe-area-inset-bottom))] shadow-nav md:hidden">
        <div className="min-w-0 flex-1">
          <p className="text-lg font-extrabold leading-tight text-ink">{formatPrice(totals.total)}</p>
          <a href="#price-details" className="text-xs font-bold text-primary">
            View price details
          </a>
        </div>
        <button type="button" className="btn-primary min-w-[150px]" onClick={openCheckout}>
          Proceed to Order
        </button>
      </div>
    </div>
    );
  }
}

function EmptyCart({ suggestions }) {
  return (
    <div className="container-app pb-10">
      <EmptyState
        icon={ShoppingCart}
        title="Your cart is empty"
        message="Looks like you haven’t added anything yet. Explore our lowest-price deals!"
        actionLabel="Start Shopping"
        actionTo="/"
      />
      <ProductRail title="Recommended For You" products={suggestions} to="/products" />
    </div>
  );
}

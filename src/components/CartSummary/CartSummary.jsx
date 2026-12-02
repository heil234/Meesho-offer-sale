import { useState } from 'react';
import { BadgePercent, ShieldCheck } from 'lucide-react';
import Sheet from '@/components/Sheet/Sheet';
import { formatPrice } from '@/utils/format';
import { FREE_DELIVERY_THRESHOLD } from '@/utils/cart';

function Row({ label, value, tone = 'text-ink' }) {
  return (
    <div className="flex items-center justify-between gap-3 text-sm">
      <dt className="text-ink-muted">{label}</dt>
      <dd className={`font-semibold ${tone}`}>{value}</dd>
    </div>
  );
}

/** Price breakdown: MRP, discount, subtotal, delivery and order total. */
export default function CartSummary({ totals, children, couponCode = '', couponMessage = '', couponOptions = [], onCouponCodeChange, onApplyCoupon, onUseCoupon }) {
  const [couponPickerOpen, setCouponPickerOpen] = useState(false);
  return (
    <>
    <section aria-labelledby="price-details" className="card p-4 sm:p-5">
      <h2 id="price-details" className="text-base font-extrabold text-ink">
        Price Details <span className="font-semibold text-ink-muted">({totals.count} {totals.count === 1 ? 'item' : 'items'})</span>
      </h2>
      <dl className="mt-4 space-y-3">
        <Row label="Total Product Price (MRP)" value={formatPrice(totals.mrp)} />
        <Row label="Total Discounts" value={`− ${formatPrice(totals.discount)}`} tone="text-success" />
        <Row label="Subtotal" value={formatPrice(totals.subtotal)} />
        {totals.couponDiscount > 0 && <Row label="Coupon discount" value={`− ${formatPrice(totals.couponDiscount)}`} tone="text-success" />}
        <Row
          label="Delivery Charges"
          value={totals.delivery === 0 ? 'FREE' : formatPrice(totals.delivery)}
          tone={totals.delivery === 0 ? 'text-success' : 'text-ink'}
        />
        <div className="border-t border-dashed border-line pt-3">
          <div className="flex items-center justify-between text-base font-extrabold text-ink">
            <dt>Order Total</dt>
            <dd>{formatPrice(totals.total)}</dd>
          </div>
        </div>
      </dl>
      <form
        className="mt-4 space-y-2"
        onSubmit={(event) => {
          event.preventDefault();
          setCouponPickerOpen(true);
        }}
      >
        <label htmlFor="cart-coupon" className="block text-xs font-bold text-ink-muted">Coupon code</label>
        <div className="flex gap-2">
          <input
            id="cart-coupon"
            className="input min-w-0 flex-1 uppercase"
            value={couponCode}
            readOnly
            onClick={() => setCouponPickerOpen(true)}
            placeholder="Choose or enter a coupon"
            autoComplete="off"
          />
          <button type="submit" className="btn-outline px-4">{couponCode ? 'Change' : 'Choose'}</button>
        </div>
        <p className="text-[11px] text-ink-subtle">Choose a saved voucher or enter a code.</p>
        {couponMessage ? (
          <p role="status" className={`text-xs font-semibold ${couponMessage.includes('applied') ? 'text-success' : 'text-error'}`}>{couponMessage}</p>
        ) : (
          <p className="text-xs text-ink-subtle">Enter a code or choose from your saved coupons.</p>
        )}
      </form>
      {totals.delivery > 0 && (
        <p className="mt-3 rounded-lg bg-warning-soft px-3 py-2 text-xs font-semibold text-warning">
          Add {formatPrice(FREE_DELIVERY_THRESHOLD - totals.subtotal)} more for FREE delivery
        </p>
      )}
      {totals.discount > 0 && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-success-soft px-3 py-2 text-sm font-bold text-success">
          <BadgePercent className="h-4 w-4 shrink-0" aria-hidden="true" />
          Yay! You are saving {formatPrice(totals.discount)} on this order
        </p>
      )}
      {children}
      <p className="mt-4 flex items-center gap-2 text-xs text-ink-subtle">
        <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden="true" />
        Safe and secure payments. Easy returns. 100% authentic products.
      </p>
    </section>
    <Sheet open={couponPickerOpen} onClose={() => setCouponPickerOpen(false)} title="Available Coupons" side="center">
      <div className="space-y-3 p-4">
        <form
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            onApplyCoupon?.();
            setCouponPickerOpen(false);
          }}
        >
          <label htmlFor="coupon-picker-code" className="sr-only">Enter coupon code</label>
          <input
            id="coupon-picker-code"
            className="input min-w-0 flex-1 uppercase"
            value={couponCode}
            onChange={(event) => onCouponCodeChange?.(event.target.value)}
            placeholder="Enter coupon code"
            autoComplete="off"
          />
          <button type="submit" className="btn-outline px-4">Use code</button>
        </form>
        {couponOptions.length ? couponOptions.map((coupon) => (
          <div key={coupon.code} className="flex items-center justify-between gap-3 rounded-xl border border-line p-3">
            <div className="min-w-0">
              <p className="truncate font-mono text-sm font-bold text-primary">
                {coupon.revealed ? coupon.code : 'Coupon voucher'}
              </p>
              <p className="mt-0.5 text-xs text-ink-muted">
                {coupon.percent ? `${coupon.percent}% off · ` : ''}Orders over {formatPrice(coupon.minimumSpend)}
              </p>
              <p className={`mt-1 text-xs font-semibold ${coupon.eligible ? 'text-success' : 'text-ink-subtle'}`}>
                {coupon.eligible ? 'Eligible for this cart' : !coupon.revealed ? 'Scratch to reveal in Coupons & Vouchers' : `Add ${formatPrice(coupon.remainingSpend)} more`}
              </p>
            </div>
            {coupon.eligible && (
              <button
                type="button"
                className="btn-outline btn-sm shrink-0"
                onClick={() => {
                  onUseCoupon?.(coupon.code);
                  setCouponPickerOpen(false);
                }}
              >
                Use
              </button>
            )}
          </div>
        )) : (
          <p className="rounded-lg bg-surface-muted p-3 text-sm text-ink-muted">No saved coupons yet. Complete an order to get a voucher.</p>
        )}
      </div>
    </Sheet>
    </>
  );
}

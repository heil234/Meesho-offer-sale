import { useEffect } from 'react';
import { CalendarDays } from 'lucide-react';
import { usePreferencesStore } from '@/store/preferencesStore';
import ScratchCoupon from '@/components/ScratchCoupon/ScratchCoupon';
import { formatPrice } from '@/utils/format';
import { isCouponExpired } from '@/utils/coupons';

export default function CouponsTab() {
  const coupons = usePreferencesStore((state) => state.couponCodes);
  const refreshCouponCodes = usePreferencesStore((state) => state.refreshCouponCodes);

  useEffect(() => {
    refreshCouponCodes();
    const timer = window.setInterval(refreshCouponCodes, 60_000);
    return () => window.clearInterval(timer);
  }, [refreshCouponCodes]);

  if (!coupons.length) {
    return (
      <p className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-muted">
        Your coupon vouchers will appear here after you place an order.
      </p>
    );
  }

  return (
    <ul className="grid gap-3 sm:grid-cols-2">
      {coupons.map((coupon) => {
        const expired = isCouponExpired(coupon);
        const status = coupon.redeemed ? 'Used' : expired ? 'Expired' : 'Available';
        const statusClass = coupon.redeemed
          ? 'bg-surface-muted text-ink-subtle'
          : expired
            ? 'bg-error-soft text-error'
            : 'bg-success-soft text-success';
        const expiryLabel = Number.isFinite(Date.parse(coupon.expiresAt))
          ? new Date(coupon.expiresAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
          : '';
        return (
          <li key={coupon.code} className={`rounded-xl border p-4 ${expired ? 'border-error/50 bg-error-soft/30' : 'border-line'}`}>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-primary">
                  {coupon.percent ? `${coupon.percent}% off` : 'Coupon voucher'}
                </h3>
                {coupon.minimumSpend && (
                  <p className="mt-1 text-xs text-ink-muted">On your next order over {formatPrice(coupon.minimumSpend)}</p>
                )}
              </div>
              <span className={`shrink-0 rounded-full px-2 py-1 text-[11px] font-bold ${statusClass}`}>
                {status}
              </span>
            </div>
            {expiryLabel && (
              <p className={`mt-2 inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${expired ? 'bg-error-soft text-error' : 'bg-warning-soft text-warning'}`}>
                <CalendarDays className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                {expired ? 'Expired on' : 'Expires on'} {expiryLabel}
              </p>
            )}
            {expired ? (
              <div className="mt-3 flex h-[52px] items-center justify-center rounded-lg border border-error/30 bg-white px-3 text-sm font-extrabold uppercase tracking-wide text-error">
                This voucher has expired
              </div>
            ) : (
              <div className="mt-3">
                <ScratchCoupon code={coupon.code} />
              </div>
            )}
          </li>
        );
      })}
    </ul>
  );
}

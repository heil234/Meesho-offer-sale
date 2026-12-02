export const COUPON_TIERS = [
  { minimum: 500, percent: 10 },
  { minimum: 1000, percent: 20 },
  { minimum: 1500, percent: 25 },
  { minimum: 2000, percent: 30 },
];

export function couponTierFor(subtotal) {
  return [...COUPON_TIERS].reverse().find((tier) => subtotal >= tier.minimum) ?? null;
}

export function createCouponCode(orderId) {
  return `MEESHO-${String(orderId).slice(-5).toUpperCase()}`;
}

const DAY_MS = 24 * 60 * 60 * 1000;

export function addCouponExpiry(coupon, now = Date.now()) {
  if (Number.isFinite(Date.parse(coupon.expiresAt))) return coupon;
  const createdAt = Number.isFinite(Date.parse(coupon.createdAt)) ? Date.parse(coupon.createdAt) : now;
  const expiryDays = 3 + Math.floor(Math.random() * 3);
  return {
    ...coupon,
    createdAt: new Date(createdAt).toISOString(),
    expiresAt: new Date(createdAt + expiryDays * DAY_MS).toISOString(),
  };
}

export function isCouponExpired(coupon, now = Date.now()) {
  const expiresAt = Date.parse(coupon.expiresAt);
  return Number.isFinite(expiresAt) && expiresAt <= now;
}

export function shouldRemoveExpiredCoupon(coupon, now = Date.now()) {
  const expiresAt = Date.parse(coupon.expiresAt);
  return Number.isFinite(expiresAt) && expiresAt + DAY_MS <= now;
}

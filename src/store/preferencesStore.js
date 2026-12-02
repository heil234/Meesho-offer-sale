import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { getCustomerId, migrateLocalStorageKey } from '@/utils/customerSession';
import { addCouponExpiry, shouldRemoveExpiredCoupon } from '@/utils/coupons';

const MAX_RECENT = 12;
const MAX_SEARCHES = 6;
const customerId = getCustomerId();
migrateLocalStorageKey(`bazario-customer-${customerId}`, `meesho-customer-${customerId}`);

/** Recently viewed products, recent searches, placed (demo) orders and UI preferences. */
export const usePreferencesStore = create(
  persist(
    (set) => ({
      recentlyViewed: [],
      recentSearches: [],
      placedOrders: [],
      addresses: [],
      defaultAddressId: '',
      couponCodes: [],
      revealedCouponCodes: [],
      profile: { name: '', phone: '', email: '', gender: '' },
      preferences: { sort: 'relevance' },

      addRecentlyViewed: (id) =>
        set((state) => ({ recentlyViewed: [id, ...state.recentlyViewed.filter((x) => x !== id)].slice(0, MAX_RECENT) })),
      addRecentSearch: (term) =>
        set((state) => {
          const clean = term.trim();
          if (!clean) return state;
          const rest = state.recentSearches.filter((t) => t.toLowerCase() !== clean.toLowerCase());
          return { recentSearches: [clean, ...rest].slice(0, MAX_SEARCHES) };
        }),
      clearRecentSearches: () => set({ recentSearches: [] }),
      addPlacedOrder: (order) => set((state) => ({ placedOrders: [order, ...state.placedOrders] })),
      cancelOrder: (orderId) => set((state) => ({
        placedOrders: state.placedOrders.map((order) =>
          order.id === orderId && order.status !== 'Delivered' && order.status !== 'Cancelled'
            ? { ...order, status: 'Cancelled', cancelledAt: new Date().toISOString() }
            : order,
        ),
      })),
      addAddress: (address) => set((state) => {
        const exists = state.addresses.some((item) => item.id === address.id);
        if (!exists && state.addresses.length >= 4) return state;
        return {
          addresses: [address, ...state.addresses.filter((item) => item.id !== address.id)],
          defaultAddressId: state.defaultAddressId || state.addresses[0]?.id || address.id,
        };
      }),
      updateAddress: (address) => set((state) => ({
        addresses: state.addresses.map((item) => item.id === address.id ? { ...item, ...address } : item),
      })),
      removeAddress: (addressId) => set((state) => {
        const addresses = state.addresses.filter((item) => item.id !== addressId);
        return {
          addresses,
          defaultAddressId: state.defaultAddressId === addressId ? (addresses[0]?.id ?? '') : state.defaultAddressId,
        };
      }),
      setDefaultAddressId: (addressId) => set({ defaultAddressId: addressId }),
      addCouponCode: (coupon) => set((state) => {
        const record = addCouponExpiry(typeof coupon === 'string' ? { code: coupon } : coupon);
        return { couponCodes: [{ ...record, redeemed: false }, ...state.couponCodes.filter((item) => item.code !== record.code)] };
      }),
      refreshCouponCodes: () => set((state) => {
        const now = Date.now();
        const couponCodes = state.couponCodes
          .map((coupon) => addCouponExpiry(coupon, now))
          .filter((coupon) => !shouldRemoveExpiredCoupon(coupon, now));
        const activeCodes = new Set(couponCodes.map((coupon) => coupon.code));
        return {
          couponCodes,
          revealedCouponCodes: state.revealedCouponCodes.filter((code) => activeCodes.has(code)),
        };
      }),
      redeemCouponCode: (code) => set((state) => ({ couponCodes: state.couponCodes.map((coupon) => coupon.code === code ? { ...coupon, redeemed: true } : coupon) })),
      revealCouponCode: (code) => set((state) => ({ revealedCouponCodes: [...new Set([...state.revealedCouponCodes, code])] })),
      setProfile: (profile) => set({ profile }),
      setPreference: (key, value) => set((state) => ({ preferences: { ...state.preferences, [key]: value } })),
    }),
    {
      name: `meesho-customer-${customerId}`,
      version: 2,
      onRehydrateStorage: () => (state) => {
        state?.refreshCouponCodes();
      },
    },
  ),
);

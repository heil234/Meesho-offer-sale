import { useEffect, useId, useState } from 'react';
import { MapPin, RotateCcw, Truck } from 'lucide-react';
import { deliveryDate } from '@/utils/format';
import { usePreferencesStore } from '@/store/preferencesStore';
import { migrateLocalStorageKey } from '@/utils/customerSession';

function getDeliveryEstimate(pincode) {
  const storageKey = `meesho_delivery_estimate_${pincode}`;
  migrateLocalStorageKey(`bazario_delivery_estimate_${pincode}`, storageKey);
  const now = Date.now();
  try {
    const cached = JSON.parse(localStorage.getItem(storageKey) || 'null');
    if (cached?.deliveryDate && cached.expiresAt > now) return cached.deliveryDate;
  } catch {
    // Fall back to a fresh estimate if browser storage is unavailable or invalid.
  }

  const days = Math.floor(Math.random() * 6) + 5;
  const estimate = deliveryDate(days);
  try {
    localStorage.setItem(storageKey, JSON.stringify({ deliveryDate: estimate, expiresAt: now + 3 * 60 * 60 * 1000 }));
  } catch {
    // The current check can still show its estimate if browser storage is unavailable.
  }
  return estimate;
}

/** Static pincode check — any valid 6-digit Indian pincode is "serviceable". */
export default function DeliveryCheck({ product }) {
  const id = useId();
  const savedPincode = usePreferencesStore((state) => (
    state.addresses.find((address) => address.id === state.defaultAddressId) ?? state.addresses[0]
  )?.pincode ?? '');
  const [pincode, setPincode] = useState(savedPincode);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (savedPincode) {
      setPincode(savedPincode);
      setResult(null);
    }
  }, [savedPincode]);

  const check = (e) => {
    e.preventDefault();
    setResult(/^[1-9]\d{5}$/.test(pincode) ? { ok: true, pincode, deliveryDate: getDeliveryEstimate(pincode) } : { ok: false });
  };

  return (
    <div className="space-y-3">
      <form onSubmit={check} className="flex gap-2">
        <label htmlFor={id} className="sr-only">
          Enter delivery pincode
        </label>
        <div className="relative flex-1">
          <MapPin className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-subtle" aria-hidden="true" />
          <input
            id={id}
            inputMode="numeric"
            maxLength={6}
            value={pincode}
            onChange={(e) => {
              setPincode(e.target.value.replace(/\D/g, ''));
              setResult(null);
            }}
            placeholder="Enter pincode"
            className="input pl-9"
          />
        </div>
        <button type="submit" className="btn-outline px-4">
          Check
        </button>
      </form>
      {result && (
        <p role="status" className={`text-sm font-semibold ${result.ok ? 'text-success' : 'text-error'}`}>
          {result.ok
            ? `Delivery to ${result.pincode} by ${result.deliveryDate}`
            : 'Please enter a valid 6-digit pincode.'}
        </p>
      )}
      <ul className="grid gap-2 text-sm text-ink-muted sm:grid-cols-2">
        <li className="flex items-center gap-2">
          <Truck className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
          {product.freeDelivery ? 'Free Delivery' : '₹49 Delivery'}
        </li>
        <li className="flex items-center gap-2">
          <RotateCcw className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />7 Days Return
        </li>
      </ul>
    </div>
  );
}

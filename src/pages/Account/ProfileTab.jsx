import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useCartStore, selectCartCount } from '@/store/cartStore';
import { useWishlistStore } from '@/store/wishlistStore';
import { usePreferencesStore } from '@/store/preferencesStore';
import { useToastStore } from '@/store/toastStore';
import { saveCustomerProfile } from '@/services/customerDataApi';

const FIELDS = [
  { key: 'name', label: 'Full Name', type: 'text', autoComplete: 'name' },
  { key: 'phone', label: 'Mobile Number', type: 'tel', autoComplete: 'tel' },
  { key: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' },
];

export default function ProfileTab() {
  const savedProfile = usePreferencesStore((s) => s.profile);
  const setProfile = usePreferencesStore((s) => s.setProfile);
  const placedOrders = usePreferencesStore((s) => s.placedOrders);
  const placed = placedOrders.length;
  const [form, setForm] = useState(() => ({
    ...savedProfile,
    phone: String(savedProfile.phone ?? '').replace(/\D/g, '').slice(0, 10),
  }));
  const [saving, setSaving] = useState(false);
  const show = useToastStore((s) => s.show);
  const cartCount = useCartStore(selectCartCount);
  const wishCount = useWishlistStore((s) => s.ids.length);

  const stats = [
    { label: 'Orders', value: placed, to: '/orders' },
    { label: 'Wishlist', value: wishCount, to: '/wishlist' },
    { label: 'In Cart', value: cartCount, to: '/cart' },
  ];

  return (
    <div className="space-y-6">
      <ul className="grid min-w-0 grid-cols-3 gap-2 sm:gap-3">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link to={stat.to} className="block min-w-0 rounded-xl bg-surface-muted p-2 text-center transition hover:bg-primary-soft sm:p-3">
              <span className="block text-lg font-extrabold text-primary sm:text-2xl">{stat.value}</span>
              <span className="block break-words text-[11px] font-semibold leading-tight text-ink-muted sm:text-xs">{stat.label}</span>
            </Link>
          </li>
        ))}
      </ul>

      <form
        className="grid min-w-0 gap-4 sm:grid-cols-2"
        onSubmit={async (event) => {
          event.preventDefault();
          if (form.phone && !/^\d{10}$/.test(form.phone)) {
            show('Enter a valid 10-digit mobile number.');
            return;
          }
          setProfile(form);
          setSaving(true);
          try {
            await saveCustomerProfile(form);
            show('Profile updated.');
          } catch (syncError) {
            show(syncError.message || 'Profile saved on this device, but cloud sync failed. Please try again.');
          } finally {
            setSaving(false);
          }
        }}
      >
        {FIELDS.map((field) => (
          <label key={field.key} className="block">
            <span className="mb-1 block text-xs font-bold text-ink-muted">{field.label}</span>
            <input
              className="input w-full min-w-0"
              type={field.type}
              autoComplete={field.autoComplete}
              inputMode={field.key === 'phone' ? 'numeric' : undefined}
              maxLength={field.key === 'phone' ? 10 : undefined}
              pattern={field.key === 'phone' ? '[0-9]{10}' : undefined}
              value={form[field.key] ?? ''}
              onChange={(event) => setForm((current) => ({
                ...current,
                [field.key]: field.key === 'phone'
                  ? event.target.value.replace(/\D/g, '').slice(0, 10)
                  : event.target.value,
              }))}
            />
          </label>
        ))}
        <fieldset className="min-w-0">
          <legend className="mb-1 block text-xs font-bold text-ink-muted">Gender (optional)</legend>
          <div className="flex flex-wrap gap-2">
            {['Female', 'Male', 'Other', 'Prefer not to say'].map((gender) => (
              <label key={gender} className={`chip max-w-full cursor-pointer text-xs sm:text-sm ${form.gender === gender ? 'chip-active' : ''}`}>
                <input
                  type="radio"
                  name="gender"
                  value={gender}
                  checked={form.gender === gender}
                  onChange={() => setForm((current) => ({ ...current, gender }))}
                  className="sr-only"
                />
                {gender}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="sm:col-span-2">
          <button type="submit" className="btn-primary w-full sm:w-auto sm:min-w-[180px]" disabled={saving}>
            {saving ? 'Saving…' : 'Save Profile'}
          </button>
        </div>
      </form>
    </div>
  );
}

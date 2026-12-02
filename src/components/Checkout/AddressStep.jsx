import { MapPin, Trash2 } from 'lucide-react';

const FIELDS = [
  { key: 'name', label: 'Full name', autoComplete: 'shipping name' },
  { key: 'phone', label: 'Phone number', type: 'tel', autoComplete: 'shipping tel', inputMode: 'numeric' },
  { key: 'line', label: 'Street address', autoComplete: 'shipping street-address', wide: true },
  { key: 'city', label: 'City', autoComplete: 'shipping address-level2' },
  { key: 'state', label: 'State', autoComplete: 'shipping address-level1' },
  { key: 'pincode', label: 'PIN code', autoComplete: 'shipping postal-code', inputMode: 'numeric', maxLength: 6 },
];

export default function AddressStep({
  address,
  onChange,
  error,
  savedAddresses = [],
  selectedAddressId = '',
  onSelectAddress,
  onEditAddress,
  onDeleteAddress,
  onAddAddress,
  editing = false,
  onCancelEdit,
}) {
  return (
    <form autoComplete="on" onSubmit={(event) => event.preventDefault()} className="space-y-4">
      <p className="flex items-center gap-2 text-sm font-bold text-ink">
        <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
        {editing ? 'Enter your delivery address' : 'Choose a delivery address'}
      </p>
      {savedAddresses.length > 0 && !editing && (
        <div className="space-y-2">
          {savedAddresses.map((saved) => (
            <div key={saved.id} className={`rounded-xl border p-3 ${selectedAddressId === saved.id ? 'border-primary bg-primary-soft/30' : 'border-line'}`}>
              <div className="flex items-start gap-2">
                <label className="flex min-w-0 flex-1 cursor-pointer items-start gap-3">
                  <input
                    type="radio"
                    name="checkout-address"
                    className="mt-1 accent-primary"
                    checked={selectedAddressId === saved.id}
                    onChange={() => onSelectAddress(saved)}
                  />
                  <span className="min-w-0 flex-1 text-sm">
                    <span className="block font-bold text-ink">{saved.name} <span className="font-normal text-ink-muted">· {saved.phone}</span></span>
                    <span className="mt-1 block text-ink-muted">{saved.line}, {saved.city}, {saved.state} – {saved.pincode}</span>
                  </span>
                </label>
                <button
                  type="button"
                  className="rounded-lg p-2 text-ink-subtle transition hover:bg-error-soft hover:text-error focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
                  aria-label={`Delete address for ${saved.name}`}
                  title="Delete address"
                  onClick={() => onDeleteAddress(saved.id)}
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {selectedAddressId === saved.id && (
                <button type="button" className="btn-outline btn-sm ml-7 mt-2" onClick={() => onEditAddress(saved)}>Change address</button>
              )}
            </div>
          ))}
          <label className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3 ${!selectedAddressId ? 'border-primary bg-primary-soft/30' : 'border-line'}`}>
            <input
              type="radio"
              name="checkout-address"
              className="accent-primary"
              checked={!selectedAddressId}
              onChange={onAddAddress}
            />
            <span className="text-sm font-bold text-primary">Use a different address</span>
          </label>
        </div>
      )}
      {savedAddresses.length === 0 && !editing && (
        <button type="button" className="btn-outline w-full" onClick={onAddAddress}>
          Add a delivery address
        </button>
      )}
      {(editing || savedAddresses.length === 0) && (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {FIELDS.map(({ key, label, wide, ...inputProps }) => (
              <label key={key} className={wide ? 'sm:col-span-2' : ''}>
                <span className="mb-1 block text-xs font-bold text-ink-muted">{label}</span>
                <input
                  className="input"
                  type={inputProps.type ?? 'text'}
                  value={address[key]}
                  onChange={(event) => onChange(key, key === 'pincode' ? event.target.value.replace(/\D/g, '').slice(0, 6) : key === 'phone' ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value)}
                  maxLength={key === 'phone' ? 10 : inputProps.maxLength}
                  inputMode={inputProps.inputMode}
                  autoComplete={inputProps.autoComplete}
                  placeholder={label}
                />
              </label>
            ))}
          </div>
        </>
      )}
      {error && <p role="alert" className="text-sm font-semibold text-error">{error}</p>}
    </form>
  );
}

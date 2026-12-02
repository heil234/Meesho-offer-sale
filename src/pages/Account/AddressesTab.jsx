import { useState } from 'react';
import { usePreferencesStore } from '@/store/preferencesStore';

const ADDRESS_FIELDS = [
  { key: 'name', label: 'Full name', autoComplete: 'name' },
  { key: 'phone', label: 'Phone number', autoComplete: 'tel', inputMode: 'numeric', maxLength: 10 },
  { key: 'line', label: 'Street address', autoComplete: 'street-address' },
  { key: 'city', label: 'City', autoComplete: 'address-level2' },
  { key: 'state', label: 'State', autoComplete: 'address-level1' },
  { key: 'pincode', label: 'PIN code', autoComplete: 'postal-code', inputMode: 'numeric', maxLength: 6 },
];
const EMPTY_ADDRESS = { name: '', phone: '', line: '', city: '', state: '', pincode: '' };

function validateAddress(address) {
  if (ADDRESS_FIELDS.some(({ key }) => !String(address[key] ?? '').trim())) return 'Please complete all address fields.';
  if (!/^\d{10}$/.test(address.phone)) return 'Enter a valid 10-digit phone number.';
  if (!/^[1-9]\d{5}$/.test(address.pincode)) return 'Enter a valid 6-digit PIN code.';
  return '';
}

export default function AddressesTab() {
  const addresses = usePreferencesStore((s) => s.addresses);
  const savedDefaultAddressId = usePreferencesStore((s) => s.defaultAddressId);
  const setDefaultAddressId = usePreferencesStore((s) => s.setDefaultAddressId);
  const updateAddress = usePreferencesStore((s) => s.updateAddress);
  const addAddress = usePreferencesStore((s) => s.addAddress);
  const removeAddress = usePreferencesStore((s) => s.removeAddress);
  const defaultAddressId = savedDefaultAddressId || addresses[0]?.id;
  const [editingAddressId, setEditingAddressId] = useState('');
  const [draft, setDraft] = useState(null);
  const [addingAddress, setAddingAddress] = useState(false);
  const [newAddress, setNewAddress] = useState(EMPTY_ADDRESS);
  const [formError, setFormError] = useState('');

  const startEditing = (address) => {
    setEditingAddressId(address.id);
    setDraft({ ...address });
  };

  const cancelEditing = () => {
    setEditingAddressId('');
    setDraft(null);
    setFormError('');
  };

  const saveAddress = (event) => {
    event.preventDefault();
    const validationError = validateAddress(draft);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    updateAddress(draft);
    cancelEditing();
  };

  const saveNewAddress = (event) => {
    event.preventDefault();
    const validationError = validateAddress(newAddress);
    if (validationError) {
      setFormError(validationError);
      return;
    }
    if (addresses.length >= 4) {
      setFormError('You can save up to 4 addresses.');
      return;
    }
    addAddress({ ...newAddress, id: `addr-${Date.now()}` });
    setNewAddress(EMPTY_ADDRESS);
    setAddingAddress(false);
    setFormError('');
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-ink-muted">Save up to 4 delivery addresses.</p>
        {addresses.length < 4 && (
          <button
            type="button"
            className="btn-primary btn-sm"
            onClick={() => {
              setAddingAddress((current) => !current);
              setFormError('');
              setEditingAddressId('');
            }}
          >
            {addingAddress ? 'Cancel add' : 'Add address'}
          </button>
        )}
      </div>
      {addingAddress && (
        <form className="space-y-3 rounded-xl border border-line p-4" onSubmit={saveNewAddress}>
          <h3 className="font-bold text-ink">Add delivery address</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {ADDRESS_FIELDS.map(({ key, label, ...inputProps }) => (
              <label key={key} className="block">
                <span className="mb-1 block text-xs font-bold text-ink-muted">{label}</span>
                <input
                  className="input"
                  value={newAddress[key]}
                        onChange={(event) => setNewAddress((current) => ({ ...current, [key]: key === 'pincode' ? event.target.value.replace(/\D/g, '').slice(0, 6) : key === 'phone' ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value }))}
                  {...inputProps}
                />
              </label>
            ))}
          </div>
          {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}
          <div className="flex gap-2">
            <button type="submit" className="btn-primary btn-sm">Save address</button>
            <button type="button" className="btn-outline btn-sm" onClick={() => { setAddingAddress(false); setFormError(''); }}>Cancel</button>
          </div>
        </form>
      )}
      {addresses.length ? (
      <ul className="grid gap-3 lg:grid-cols-2">
      {addresses.map((a) => {
        const isDefault = a.id === defaultAddressId;
        const isEditing = editingAddressId === a.id;
        return (
          <li key={a.id} className="rounded-xl border border-line p-4">
            <div className="flex items-center gap-2">
              <span className="text-sm font-extrabold text-ink">Delivery address</span>
              {isDefault && <span className="rounded-full bg-success-soft px-2 py-0.5 text-[11px] font-bold text-success">Default</span>}
            </div>
            {isEditing ? (
              <form className="mt-3 space-y-3" onSubmit={saveAddress}>
                <div className="grid gap-3 sm:grid-cols-2">
                  {ADDRESS_FIELDS.map(({ key, label, ...inputProps }) => (
                    <label key={key} className="block">
                      <span className="mb-1 block text-xs font-bold text-ink-muted">{label}</span>
                      <input
                        className="input"
                        value={draft[key] ?? ''}
                        onChange={(event) => setDraft((current) => ({ ...current, [key]: key === 'pincode' ? event.target.value.replace(/\D/g, '').slice(0, 6) : key === 'phone' ? event.target.value.replace(/\D/g, '').slice(0, 10) : event.target.value }))}
                        {...inputProps}
                      />
                    </label>
                  ))}
                </div>
                {formError && <p role="alert" className="text-sm font-semibold text-error">{formError}</p>}
                <div className="flex gap-2">
                  <button type="submit" className="btn-primary btn-sm">Save address</button>
                  <button type="button" className="btn-outline btn-sm" onClick={cancelEditing}>Cancel</button>
                </div>
              </form>
            ) : (
              <>
            <p className="mt-2 text-sm font-semibold text-ink">{a.name}</p>
            <p className="mt-0.5 text-sm text-ink-muted">
              {a.line}, {a.city}, {a.state} – {a.pincode}
            </p>
            <p className="mt-0.5 text-sm text-ink-muted">{a.phone}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button type="button" className="btn-outline btn-sm" onClick={() => startEditing(a)}>Edit</button>
              {!isDefault && <button type="button" className="btn-outline btn-sm" onClick={() => setDefaultAddressId(a.id)}>Set as default</button>}
              <button type="button" className="btn-outline btn-sm border-error text-error hover:bg-error-soft" onClick={() => removeAddress(a.id)}>Delete</button>
            </div>
              </>
            )}
          </li>
        );
      })}
      </ul>
      ) : <p className="rounded-xl border border-dashed border-line p-4 text-sm text-ink-muted">No saved addresses yet. Add one to use it at checkout.</p>}
    </div>
  );
}

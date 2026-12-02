import { CheckCircle2 } from 'lucide-react';
import { PAYMENT_METHODS } from './paymentMethods';
import UpiPaymentQr from './UpiPaymentQr';

export function PaymentReferenceField({
  paymentReference,
  onPaymentReferenceChange,
  referenceChecked,
  referenceStatusMessage,
  onCheckReference,
  error,
}) {
  return (
    <div className="space-y-3 rounded-xl border border-line p-3">
      <label className="block">
        <span className="mb-1 block text-xs font-bold text-ink-muted">UPI transaction ID / UTR</span>
        <div className="relative">
          <input
            id="payment-reference"
            className={`input ${referenceChecked ? 'pr-10' : ''}`}
            value={paymentReference}
            onChange={(event) => onPaymentReferenceChange(event.target.value.replace(/\D/g, '').slice(0, 50))}
            placeholder="Enter reference from your payment app"
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={50}
            autoComplete="off"
          />
          {referenceChecked && <CheckCircle2 className="absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2 text-success" aria-label="Transaction ID accepted" />}
        </div>
      </label>
      <div className="flex flex-wrap items-center gap-2">
        {!referenceChecked && (
          <button type="button" className="btn-outline btn-sm" onClick={onCheckReference}>Verify and Save</button>
        )}
        {referenceStatusMessage && (
          <p role="status" className="min-w-0 flex-1 rounded-lg bg-info-soft px-3 py-2 text-xs font-semibold text-info">
            {referenceStatusMessage}
          </p>
        )}
      </div>
      {error && <p role="alert" className="text-sm font-semibold text-error">{error}</p>}
    </div>
  );
}

/** UPI payment options for desktop and mobile. */
export default function PaymentStep({
  isMobileDevice,
  paymentLink,
  method = 'qr',
  onMethodChange,
  selectedDesktopOption = 'qr',
  onDesktopOptionChange,
  showQr = false,
  desktopAppMessage = '',
}) {
  if (!isMobileDevice) {
    if (showQr) {
      return (
        <div className="flex justify-center py-2">
          <div className="relative w-fit overflow-hidden rounded-xl border border-line bg-white p-3 pt-8">
            <span className="absolute -right-8 top-4 w-28 rotate-45 bg-primary py-1 text-center text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
              New
            </span>
            <UpiPaymentQr value={paymentLink} />
            <p className="mt-2 text-center text-sm font-semibold text-ink">Scan with any UPI app on your phone</p>
            <p className="mt-2 text-center text-xs font-semibold text-primary">Enter your transaction ID on the next step. Your offer will be applied after verification.</p>
          </div>
        </div>
      );
    }

    return (
      <div className="space-y-3">
        <div role="radiogroup" aria-label="Payment method" className="space-y-2">
          <button
            type="button"
            role="radio"
            aria-checked={selectedDesktopOption === 'qr'}
            onClick={() => onDesktopOptionChange('qr')}
            className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${selectedDesktopOption === 'qr' ? 'border-primary bg-primary-soft/30' : 'border-line bg-surface-muted hover:border-primary'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
          >
            <img src="/assets/payment/qr.png" alt="" width="28" height="28" className="h-7 w-7 shrink-0 rounded-md bg-white object-contain p-0.5" />
            <span className="min-w-0 flex-1 text-sm font-bold text-ink">Scan QR Code</span>
            <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selectedDesktopOption === 'qr' ? 'border-primary' : 'border-line'}`} aria-hidden="true">
              {selectedDesktopOption === 'qr' && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
            </span>
          </button>
          {PAYMENT_METHODS.map((paymentMethod) => {
            const selected = selectedDesktopOption === paymentMethod.id;
            return (
              <button
                key={paymentMethod.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => onDesktopOptionChange(paymentMethod.id)}
                className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${selected ? 'border-primary bg-primary-soft/30' : 'border-line bg-surface-muted hover:border-primary'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}
              >
                <img src={paymentMethod.icon} alt="" width="40" height="40" className="h-10 w-10 shrink-0 rounded-lg bg-primary-soft p-2" />
                <span className="min-w-0 flex-1 text-sm font-bold text-ink">{paymentMethod.label}</span>
                <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-primary' : 'border-line'}`} aria-hidden="true">
                  {selected && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}
                </span>
              </button>
            );
          })}
        </div>
        {desktopAppMessage && (
          <p role="status" className="rounded-lg bg-info-soft px-3 py-2 text-xs font-semibold text-info">
            {desktopAppMessage}
          </p>
        )}
      </div>
    );
  }

  if (method === 'qr' && showQr) {
    return (
      <div className="flex justify-center py-2">
        <div className="relative w-fit overflow-hidden rounded-xl border border-line bg-white p-3 pt-8">
          <span className="absolute -right-8 top-4 w-28 rotate-45 bg-primary py-1 text-center text-[10px] font-extrabold uppercase tracking-wide text-white shadow-sm">
            New
          </span>
          <UpiPaymentQr value={paymentLink} />
          <p className="mt-2 text-center text-sm font-semibold text-ink">Scan with any UPI app on your phone</p>
          <p className="mt-2 text-center text-xs font-semibold text-primary">Enter your transaction ID on the next step. Your offer will be applied after verification.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div role="radiogroup" aria-label="Choose how to pay" className="space-y-2">
        <button type="button" role="radio" aria-checked={method === 'qr'} onClick={() => onMethodChange('qr')}
          className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${method === 'qr' ? 'border-primary bg-primary-soft/30' : 'border-line bg-surface-muted'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
          <img src="/assets/payment/qr.png" alt="" width="40" height="40" className="h-10 w-10 shrink-0 rounded-lg bg-white object-contain p-1" />
          <span className="min-w-0 flex-1 text-sm font-bold text-ink">Scan QR Code</span>
          <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${method === 'qr' ? 'border-primary' : 'border-line'}`} aria-hidden="true">{method === 'qr' && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}</span>
        </button>
        {PAYMENT_METHODS.map((paymentMethod) => {
          const selected = method === paymentMethod.id;
          return (
            <button key={paymentMethod.id} type="button" role="radio" aria-checked={selected} onClick={() => onMethodChange(paymentMethod.id)}
              className={`flex w-full min-w-0 items-center gap-3 rounded-xl border p-3 text-left transition ${selected ? 'border-primary bg-primary-soft/30' : 'border-line bg-surface-muted'} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary`}>
              <img src={paymentMethod.icon} alt="" width="40" height="40" className="h-10 w-10 shrink-0 rounded-lg bg-primary-soft p-2" />
              <span className="min-w-0 flex-1 text-sm font-bold text-ink">{paymentMethod.label}</span>
              <span className={`flex h-5 w-5 items-center justify-center rounded-full border-2 ${selected ? 'border-primary' : 'border-line'}`} aria-hidden="true">{selected && <span className="h-2.5 w-2.5 rounded-full bg-primary" />}</span>
            </button>
          );
        })}
      </div>
      {method === 'qr' && showQr && (
        <div className="space-y-2 rounded-xl border border-line p-3 text-center">
          <UpiPaymentQr value={paymentLink} />
          <p className="text-sm font-bold text-ink">Scan this QR code with any UPI app.</p>
        </div>
      )}
    </div>
  );
}

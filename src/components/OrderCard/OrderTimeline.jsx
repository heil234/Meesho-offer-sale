import { Check, CircleX } from 'lucide-react';
import { ORDER_STEPS } from '@/data/orders';
import { getOrderStatusMessage } from '@/utils/orderProgress';

/** Estimated tracking timeline for this frontend demo. */
export default function OrderTimeline({ status, cancelledAt }) {
  if (status === 'Cancelled') {
    return (
      <div className="space-y-3">
        <div className="flex items-center gap-2 rounded-lg bg-error-soft px-3 py-2 text-sm font-semibold text-error">
          <CircleX className="h-5 w-5 shrink-0" aria-hidden="true" />
          <p>Order cancelled{cancelledAt ? ` on ${new Date(cancelledAt).toLocaleDateString()}` : ''}.</p>
        </div>
        <ol className="relative flex items-start" aria-label="Order progress">
          <li className="z-10 flex flex-1 flex-col items-center gap-2 text-sm font-bold text-ink">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-success text-white"><Check className="h-4 w-4" aria-hidden="true" /></span>
            <span>Ordered</span>
          </li>
          <li className="absolute left-1/4 right-1/4 top-3.5 h-0.5 bg-error" aria-hidden="true" />
          <li className="z-10 flex flex-1 flex-col items-center gap-2 text-sm font-bold text-error">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-error text-white"><CircleX className="h-4 w-4" aria-hidden="true" /></span>
            <span>Cancelled</span>
          </li>
        </ol>
        <p className="rounded-lg bg-surface-muted px-3 py-2 text-sm text-ink-muted">Your refund will be credited to your original payment method within 7 to 10 working days.</p>
      </div>
    );
  }

  const current = status === 'Delayed' ? ORDER_STEPS.indexOf('Out for Delivery') : ORDER_STEPS.indexOf(status);
  return (
    <div className="space-y-3">
      {getOrderStatusMessage(status) && (
        <p className={`rounded-lg px-3 py-2 text-sm font-semibold ${status === 'Delayed' ? 'bg-warning-soft text-warning' : 'bg-info-soft text-info'}`}>
          {getOrderStatusMessage(status)}
        </p>
      )}
      <ol className="flex flex-col gap-0 sm:flex-row" aria-label="Estimated order progress">
        {ORDER_STEPS.map((step, i) => {
          const done = i <= current;
          return (
            <li key={step} className="relative flex gap-3 pb-5 last:pb-0 sm:flex-1 sm:flex-col sm:items-center sm:gap-2 sm:pb-0 sm:text-center">
              {i < ORDER_STEPS.length - 1 && (
                <span
                  className={`absolute left-[11px] top-6 h-[calc(100%-24px)] w-0.5 sm:left-[calc(50%+14px)] sm:top-[11px] sm:h-0.5 sm:w-[calc(100%-28px)] ${i < current ? 'bg-success' : 'bg-line'}`}
                  aria-hidden="true"
                />
              )}
              <span className={`relative z-10 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border-2 ${done ? 'border-success bg-success text-white' : 'border-line bg-white'}`}>
                {done && <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />}
              </span>
              <span className={`text-xs font-bold sm:text-[13px] ${done ? 'text-ink' : 'text-ink-subtle'}`}>
                {step}
                <span className="sr-only">{done ? ' (completed)' : ' (pending)'}</span>
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

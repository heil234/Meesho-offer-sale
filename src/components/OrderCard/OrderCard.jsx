import { useEffect, useId, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown } from 'lucide-react';
import OrderStatusBadge from './OrderStatusBadge';
import OrderTimeline from './OrderTimeline';
import { productById } from '@/data/products';
import ProductImage from '@/components/ProductImage/ProductImage';
import { formatDate, formatPrice } from '@/utils/format';
import { getEstimatedOrderStatus } from '@/utils/orderProgress';

export default function OrderCard({ order, onCancel }) {
  const [open, setOpen] = useState(false);
  const [now, setNow] = useState(Date.now());
  const detailsId = useId();
  const items = order.items.map((i) => ({ ...i, product: productById[i.productId] })).filter((i) => i.product);
  const total = order.total ?? items.reduce((s, i) => s + i.product.price * i.qty, 0);
  const address = order.address;
  const displayStatus = getEstimatedOrderStatus(order, now);
  const paymentComplete = ['customer-confirmed', 'reference-submitted'].includes(order.paymentStatus) || (Boolean(order.createdAt) && Boolean(order.payment));

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <article className="card overflow-hidden animate-fade-up">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-surface-muted px-4 py-3">
        <div className="min-w-0">
          <h2 className="text-sm font-extrabold text-ink">Order #{order.id}</h2>
          <p className="text-xs text-ink-subtle">Placed on {formatDate(order.date)}</p>
        </div>
        <OrderStatusBadge status={displayStatus} estimated={Boolean(order.createdAt)} />
      </header>

      <ul className="divide-y divide-line">
        {items.map((i) => (
          <li key={i.productId} className="flex gap-3 px-4 py-3">
            <Link to={`/product/${i.product.id}`} className="shrink-0 rounded-lg">
              <ProductImage src={i.product.image} alt={i.product.title} width="64" height="80" loading="lazy" className="h-20 w-16 rounded-lg border border-line object-cover" />
            </Link>
            <div className="min-w-0 flex-1">
              <Link to={`/product/${i.product.id}`} className="line-clamp-2 rounded text-sm font-semibold text-ink hover:text-primary">
                {i.product.title}
              </Link>
              <p className="mt-1 text-xs text-ink-muted">
                Qty {i.qty}
                {i.size ? ` · Size ${i.size}` : ''}
              </p>
              <p className="mt-1 text-sm font-bold text-ink">{formatPrice(i.product.price * i.qty)}</p>
            </div>
          </li>
        ))}
      </ul>

      <footer className="border-t border-line px-4 py-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-muted">
            Total: <strong className="text-base text-ink">{formatPrice(total)}</strong>
          </p>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls={detailsId}
            className="btn-outline btn-sm"
          >
            {open ? 'Hide Details' : 'View Details'}
            <ChevronDown className={`h-4 w-4 transition ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
          </button>
        </div>
        {open && (
          <div id={detailsId} className="mt-4 space-y-4 animate-fade-in">
            <OrderTimeline status={displayStatus} cancelledAt={order.cancelledAt} />
            {displayStatus === 'Ordered' && paymentComplete && onCancel && (
              <div className="flex justify-end">
                <button
                  type="button"
                  className="btn-outline btn-sm text-error hover:bg-error-soft"
                  onClick={onCancel}
                >
                  Cancel Order
                </button>
              </div>
            )}
            <dl className="grid gap-3 text-sm sm:grid-cols-2">
              {address && (
                <div className="rounded-lg bg-surface-muted p-3">
                  <dt className="text-xs font-bold uppercase text-ink-subtle">Delivery Address</dt>
                  <dd className="mt-1 text-ink-muted">
                    {address.name}, {address.line}, {address.city}, {address.state} – {address.pincode}
                  </dd>
                </div>
              )}
              <div className="rounded-lg bg-surface-muted p-3">
                <dt className="text-xs font-bold uppercase text-ink-subtle">Payment</dt>
                <dd className="mt-1 text-ink-muted">
                  {order.payment}
                  {order.paymentStatus === 'reference-submitted' ? (
                    null
                  ) : paymentComplete ? (
                    <span className="block text-xs text-success">Payment marked complete</span>
                  ) : null}
                </dd>
              </div>
            </dl>
          </div>
        )}
      </footer>
    </article>
  );
}

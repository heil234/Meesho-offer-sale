import { useCallback, useEffect, useMemo, useState } from 'react';
import { CheckCircle2, PackageOpen } from 'lucide-react';
import OrderCard from '@/components/OrderCard/OrderCard';
import EmptyState from '@/components/EmptyState/EmptyState';
import Breadcrumbs from '@/components/Breadcrumbs/Breadcrumbs';
import Sheet from '@/components/Sheet/Sheet';
import { usePreferencesStore } from '@/store/preferencesStore';
import { usePageMeta } from '@/hooks/usePageMeta';
import { getEstimatedOrderStatus } from '@/utils/orderProgress';

const FILTERS = ['All', 'Ordered', 'Shipped', 'Out for Delivery', 'Delayed', 'Cancelled'];

export default function Orders() {
  usePageMeta('My Orders');
  const placedOrders = usePreferencesStore((s) => s.placedOrders);
  const cancelOrder = usePreferencesStore((s) => s.cancelOrder);
  const [filter, setFilter] = useState('All');
  const [now, setNow] = useState(Date.now());
  const [cancelDialog, setCancelDialog] = useState(null);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!cancelDialog?.completed) return undefined;
    const timeout = window.setTimeout(() => setCancelDialog(null), 5000);
    return () => window.clearTimeout(timeout);
  }, [cancelDialog?.completed]);

  const all = useMemo(() => [...placedOrders].sort((a, b) => b.date.localeCompare(a.date)), [placedOrders]);
  const visible = filter === 'All' ? all : all.filter((o) => getEstimatedOrderStatus(o, now) === filter);
  const counts = useMemo(() => all.reduce((acc, order) => {
    const status = getEstimatedOrderStatus(order, now);
    return { ...acc, [status]: (acc[status] ?? 0) + 1 };
  }, { All: all.length }), [all, now]);
  const closeCancelDialog = useCallback(() => setCancelDialog(null), []);
  const confirmCancel = () => {
    if (!cancelDialog || cancelDialog.completed) return;
    cancelOrder(cancelDialog.orderId);
    setCancelDialog((current) => ({ ...current, completed: true }));
  };
  const cancelTargetOrder = all.find((order) => order.id === cancelDialog?.orderId);

  return (
    <div className="container-app max-w-4xl py-4 sm:py-6">
      <Breadcrumbs items={[{ label: 'Home', to: '/' }, { label: 'Account', to: '/account' }, { label: 'My Orders' }]} />
      <h1 className="section-title mb-4 mt-3">My Orders</h1>

      <div role="group" aria-label="Filter orders by status" className="scrollbar-none -mx-4 mb-4 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
        {FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            aria-pressed={filter === f}
            onClick={() => setFilter(f)}
            className={`chip shrink-0 ${filter === f ? 'chip-active' : ''}`}
          >
            {f}
            <span className="text-xs opacity-70">{counts[f] ?? 0}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState icon={PackageOpen} title={`No ${filter.toLowerCase()} orders`} message="Orders with this status will show up here." actionLabel="Continue Shopping" actionTo="/" />
      ) : (
        <div className="space-y-4">
          {visible.map((o) => (
            <OrderCard key={o.id} order={o} onCancel={() => setCancelDialog({ orderId: o.id, completed: false })} />
          ))}
        </div>
      )}
      <Sheet
        open={Boolean(cancelDialog)}
        onClose={closeCancelDialog}
        title={cancelDialog?.completed ? 'Order cancelled' : 'Cancel order?'}
        side="center"
        hideHeader={Boolean(cancelDialog?.completed)}
        footer={!cancelDialog?.completed && (
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <button type="button" className="btn-outline" onClick={closeCancelDialog}>Keep Order</button>
            <button type="button" className="btn-primary bg-error hover:bg-error" onClick={confirmCancel}>Yes, Cancel Order</button>
          </div>
        )}
      >
        {cancelDialog?.completed ? (
          <div className="px-5 py-7 text-center">
            <h2 className="mb-4 text-lg font-extrabold text-ink">Order cancelled</h2>
            <CheckCircle2 className="mx-auto h-12 w-12 text-success" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-extrabold text-ink">Order #{cancelTargetOrder?.id} cancelled</h2>
            <p className="mt-2 text-sm text-ink-muted">After cancellation, your refund will be credited to your original payment method within 7 to 10 working days.</p>
            <p className="mt-3 inline-flex rounded-full bg-error-soft px-3 py-1 text-xs font-bold text-error">Status: Cancelled</p>
          </div>
        ) : (
          <div className="space-y-3 px-5 py-5">
            <p className="text-sm text-ink">Are you sure you want to cancel order <strong>#{cancelTargetOrder?.id}</strong>?</p>
            <p className="rounded-lg bg-info-soft px-3 py-2 text-sm text-info">After cancellation, your refund will be credited to your original payment method within 7 to 10 working days.</p>
            <p className="text-xs text-ink-muted">Confirming will update the order status to Cancelled.</p>
          </div>
        )}
      </Sheet>
    </div>
  );
}

import { CheckCircle2, CircleX, PackageCheck, Truck, Bike } from 'lucide-react';

export const STATUS_STYLES = {
  Ordered: { tone: 'bg-info-soft text-info', icon: PackageCheck },
  Shipped: { tone: 'bg-warning-soft text-warning', icon: Truck },
  'Out for Delivery': { tone: 'bg-secondary-soft text-secondary', icon: Bike },
  Delivered: { tone: 'bg-success-soft text-success', icon: CheckCircle2 },
  Cancelled: { tone: 'bg-error-soft text-error', icon: CircleX },
  Delayed: { tone: 'bg-warning-soft text-warning', icon: Truck },
};

export default function OrderStatusBadge({ status, estimated = false }) {
  const { tone, icon: Icon } = STATUS_STYLES[status];
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-extrabold ${tone}`}>
      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
      {estimated && status !== 'Ordered' && status !== 'Cancelled' && status !== 'Delivered' ? `Est. ${status}` : status}
    </span>
  );
}

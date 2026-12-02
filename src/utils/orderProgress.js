const THREE_HOURS = 3 * 60 * 60 * 1000;
const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
const FIFTEEN_DAYS = 15 * 24 * 60 * 60 * 1000;

export function getEstimatedOrderStatus(order, now = Date.now()) {
  if (order.status === 'Cancelled' || order.status === 'Delivered') return order.status;
  if (!order.createdAt) return order.status;

  const age = Math.max(0, now - new Date(order.createdAt).getTime());
  if (age < THREE_HOURS) return 'Ordered';
  if (age < SEVEN_DAYS) return 'Shipped';
  if (age < FIFTEEN_DAYS) return 'Out for Delivery';
  return 'Delayed';
}

export function getOrderStatusMessage(status) {
  switch (status) {
    case 'Ordered':
      return 'Order received. Tracking will update as the estimated delivery window progresses.';
    case 'Shipped':
      return 'Estimated update: your order is in transit.';
    case 'Out for Delivery':
      return 'Estimated update: delivery is approaching. Check back for the latest information.';
    case 'Delayed':
      return 'There is no live carrier update for this order. Contact support to confirm delivery or request cancellation.';
    default:
      return '';
  }
}

export function getOrderProgressPercent(order, now = Date.now()) {
  if (order.status === 'Delivered') return 100;
  const THREE_HOURS = 3 * 60 * 60 * 1000;
  const SEVEN_DAYS = 7 * 24 * 60 * 60 * 1000;
  const FIFTEEN_DAYS = 15 * 24 * 60 * 60 * 1000;
  if (!order.createdAt) return order.status === 'Cancelled' ? 0 : 10;

  const age = Math.max(0, now - new Date(order.createdAt).getTime());
  if (age < THREE_HOURS) return (age / THREE_HOURS) * 25;
  if (age < SEVEN_DAYS) return 25 + ((age - THREE_HOURS) / (SEVEN_DAYS - THREE_HOURS)) * 25;
  if (age < FIFTEEN_DAYS) return 50 + ((age - SEVEN_DAYS) / (FIFTEEN_DAYS - SEVEN_DAYS)) * 25;
  return 75;
}

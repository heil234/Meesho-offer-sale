import { productById } from '@/data/products';

export const FREE_DELIVERY_THRESHOLD = 299;
export const DELIVERY_FEE = 49;

/** Joins cart lines with product data, dropping lines whose product no longer exists. */
export const resolveCartLines = (items) =>
  items.map((line) => ({ ...line, product: productById[line.productId] })).filter((line) => line.product);

export function computeTotals(lines) {
  const mrp = lines.reduce((sum, l) => sum + l.product.originalPrice * l.qty, 0);
  const subtotal = lines.reduce((sum, l) => sum + l.product.price * l.qty, 0);
  // Delivery is free for every order, regardless of cart value.
  const delivery = 0;
  return {
    count: lines.reduce((sum, l) => sum + l.qty, 0),
    mrp,
    discount: mrp - subtotal,
    subtotal,
    delivery,
    total: subtotal + delivery,
  };
}

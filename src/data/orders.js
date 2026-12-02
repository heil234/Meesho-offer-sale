/** Order lifecycle used to render tracking timelines. */
export const ORDER_STEPS = ['Ordered', 'Shipped', 'Out for Delivery', 'Delivered'];

export const orders = [
  { id: 'ORD10234', date: '2026-11-12', status: 'Delivered', payment: 'UPI', items: [{ productId: 'p001', qty: 1, size: 'M' }] },
  { id: 'ORD10241', date: '2026-11-20', status: 'Out for Delivery', payment: 'UPI', items: [{ productId: 'p051', qty: 1 }, { productId: 'p029', qty: 2 }] },
  { id: 'ORD10252', date: '2026-11-23', status: 'Shipped', payment: 'Card', items: [{ productId: 'p036', qty: 1 }] },
  { id: 'ORD10260', date: '2026-11-26', status: 'Ordered', payment: 'UPI', items: [{ productId: 'p046', qty: 1, size: 'UK 8' }, { productId: 'p015', qty: 1, size: 'L' }] },
  { id: 'ORD10198', date: '2026-10-30', status: 'Cancelled', payment: 'UPI', items: [{ productId: 'p041', qty: 1 }] },
  { id: 'ORD10176', date: '2026-10-18', status: 'Delivered', payment: 'Card', items: [{ productId: 'p003', qty: 1, size: 'Free Size' }, { productId: 'p037', qty: 2 }] },
];

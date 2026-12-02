const inr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 });
const count = new Intl.NumberFormat('en-IN');
const dateFmt = new Intl.DateTimeFormat('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

export const formatPrice = (value) => inr.format(value);
export const formatCount = (value) => count.format(value);
export const formatDate = (iso) => dateFmt.format(new Date(iso));

/** Date `days` from today, e.g. "Mon, 2 Dec". */
export const deliveryDate = (days) =>
  new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short' }).format(
    new Date(Date.now() + days * 86400000),
  );

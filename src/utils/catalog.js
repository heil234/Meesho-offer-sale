import { products } from '@/data/products';

export const SORT_OPTIONS = [
  { value: 'relevance', label: 'Relevance' },
  { value: 'new', label: 'New Arrivals' },
  { value: 'price-asc', label: 'Price (Low to High)' },
  { value: 'price-desc', label: 'Price (High to Low)' },
  { value: 'rating', label: 'Ratings' },
  { value: 'discount', label: 'Discount' },
];

export const PRICE_RANGES = [
  { id: 'u300', label: 'Under ₹300', min: 0, max: 299 },
  { id: '300-500', label: '₹300 – ₹500', min: 300, max: 500 },
  { id: '500-800', label: '₹500 – ₹800', min: 501, max: 800 },
  { id: 'o800', label: 'Above ₹800', min: 801, max: Infinity },
];

export const RATING_OPTIONS = [4.3, 4.0, 3.5];
export const DISCOUNT_OPTIONS = [70, 60, 50];

export const EMPTY_FILTERS = { categories: [], prices: [], rating: null, discount: null, freeDelivery: false };

const normalise = (s) => s.toLowerCase().replace(/[^a-z0-9 ]/g, ' ');

/** Return a shuffled copy so each discovery view can vary without mutating catalog data. */
export function shuffleProducts(list) {
  const shuffled = [...list];
  for (let i = shuffled.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

/** Relevance-scored local search across title, category, kind, colour and material. */
export function searchProducts(query, source = products) {
  const terms = normalise(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) return [];
  return source
    .map((p) => {
      const title = normalise(p.title);
      const meta = normalise(`${p.categoryName} ${p.kind} ${p.color} ${p.material}`);
      let score = 0;
      for (const t of terms) {
        const stem = t.length > 3 && t.endsWith('s') ? t.slice(0, -1) : t;
        if (title.includes(stem)) score += title.split(' ').some((w) => w.startsWith(stem)) ? 3 : 2;
        else if (meta.includes(stem)) score += 1;
        else return null;
      }
      return { p, score };
    })
    .filter(Boolean)
    .sort((a, b) => b.score - a.score || b.p.reviews - a.p.reviews)
    .map((r) => r.p);
}

export function applyFilters(list, filters) {
  return list.filter((p) => {
    if (filters.categories.length && !filters.categories.includes(p.category)) return false;
    if (filters.prices.length) {
      const inRange = filters.prices.some((id) => {
        const r = PRICE_RANGES.find((x) => x.id === id);
        return r && p.price >= r.min && p.price <= r.max;
      });
      if (!inRange) return false;
    }
    if (filters.rating && p.rating < filters.rating) return false;
    if (filters.discount && p.discount < filters.discount) return false;
    if (filters.freeDelivery && !p.freeDelivery) return false;
    return true;
  });
}

export function sortProducts(list, sort) {
  const sorted = [...list];
  switch (sort) {
    case 'price-asc':
      return sorted.sort((a, b) => a.price - b.price);
    case 'price-desc':
      return sorted.sort((a, b) => b.price - a.price);
    case 'rating':
      return sorted.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
    case 'discount':
      return sorted.sort((a, b) => b.discount - a.discount);
    case 'new':
      return sorted.sort((a, b) => b.id.localeCompare(a.id));
    default:
      return list;
  }
}

export const countActiveFilters = (f) =>
  f.categories.length + f.prices.length + (f.rating ? 1 : 0) + (f.discount ? 1 : 0) + (f.freeDelivery ? 1 : 0);

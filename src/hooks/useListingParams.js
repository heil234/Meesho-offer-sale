import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SORT_OPTIONS } from '@/utils/catalog';

const list = (v) => (v ? v.split(',').filter(Boolean) : []);
const VALID_SORTS = new Set(SORT_OPTIONS.map((o) => o.value));

/**
 * Keeps listing filters & sort in the URL (?cat=&price=&rating=&disc=&free=&sort=)
 * so listings are shareable and survive refresh. Other params (e.g. `q`) are kept.
 */
export function useListingParams() {
  const [params, setParams] = useSearchParams();

  const filters = useMemo(
    () => ({
      categories: list(params.get('cat')),
      prices: list(params.get('price')),
      rating: params.get('rating') ? Number(params.get('rating')) : null,
      discount: params.get('disc') ? Number(params.get('disc')) : null,
      freeDelivery: params.get('free') === '1',
    }),
    [params],
  );

  const sortParam = params.get('sort');
  const sort = VALID_SORTS.has(sortParam) ? sortParam : 'relevance';

  const update = useCallback(
    (mutate) =>
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          mutate(next);
          return next;
        },
        { replace: true },
      ),
    [setParams],
  );

  const setFilters = useCallback(
    (f) =>
      update((next) => {
        const put = (key, value) => (value ? next.set(key, value) : next.delete(key));
        put('cat', f.categories.join(','));
        put('price', f.prices.join(','));
        put('rating', f.rating ? String(f.rating) : '');
        put('disc', f.discount ? String(f.discount) : '');
        put('free', f.freeDelivery ? '1' : '');
      }),
    [update],
  );

  const setSort = useCallback((value) => update((next) => (value === 'relevance' ? next.delete('sort') : next.set('sort', value))), [update]);

  return { filters, sort, setFilters, setSort };
}

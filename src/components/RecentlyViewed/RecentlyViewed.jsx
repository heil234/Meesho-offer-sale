import { useMemo } from 'react';
import ProductRail from '@/components/ProductRail/ProductRail';
import { productById } from '@/data/products';
import { usePreferencesStore } from '@/store/preferencesStore';

export default function RecentlyViewed({ excludeId }) {
  const ids = usePreferencesStore((s) => s.recentlyViewed);
  const items = useMemo(() => ids.filter((id) => id !== excludeId).map((id) => productById[id]).filter(Boolean), [ids, excludeId]);
  return <ProductRail title="Recently Viewed" products={items} />;
}

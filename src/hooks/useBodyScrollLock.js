import { useEffect } from 'react';

/** Locks page scroll while an overlay (drawer, sheet, dialog) is open. */
export function useBodyScrollLock(active) {
  useEffect(() => {
    if (!active) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [active]);
}

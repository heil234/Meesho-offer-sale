import { createPortal } from 'react-dom';
import { useEffect } from 'react';
import SearchBar from '@/components/SearchBar/SearchBar';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

/** Full-screen search overlay for small screens. */
export default function MobileSearch({ open, onClose }) {
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label="Search" className="fixed inset-0 z-[60] bg-white animate-fade-in md:hidden">
      <div className="flex min-w-0 items-center border-b border-line px-3 py-2">
        <SearchBar autoFocus onDone={onClose} className="min-w-0 flex-1" cancelLabel="Cancel" />
      </div>
    </div>,
    document.body,
  );
}

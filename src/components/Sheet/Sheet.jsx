import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { useBodyScrollLock } from '@/hooks/useBodyScrollLock';

const PANEL = {
  left: 'left-0 top-0 h-full w-[86%] max-w-[340px] animate-slide-in',
  bottom: 'bottom-0 left-0 max-h-[88vh] w-full rounded-t-2xl animate-slide-up',
  center:
    'bottom-0 left-0 max-h-[92vh] w-full rounded-t-2xl animate-slide-up sm:bottom-auto sm:left-1/2 sm:top-1/2 sm:max-w-lg sm:-translate-x-1/2 sm:-translate-y-1/2 sm:rounded-2xl sm:animate-fade-in',
};

/** Accessible overlay panel used for the mobile menu, filters and checkout. */
export default function Sheet({ open, onClose, title, side = 'bottom', children, footer, hideHeader = false }) {
  const panelRef = useRef(null);
  useBodyScrollLock(open);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    panelRef.current?.focus();
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'Tab' && panelRef.current) {
        const focusables = panelRef.current.querySelectorAll(
          'a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])',
        );
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      previouslyFocused?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[60]">
      <div className="absolute inset-0 bg-black/45 animate-fade-in" onClick={onClose} aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        className={`absolute flex flex-col overflow-hidden bg-surface shadow-lift outline-none ${PANEL[side]}`}
      >
        {!hideHeader && (
          <div className="flex shrink-0 items-center justify-between border-b border-line px-4 py-3">
            <h2 className="text-base font-extrabold text-ink">{title}</h2>
            <button type="button" className="icon-btn -mr-2" onClick={onClose} aria-label="Close">
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        )}
        <div className="flex-1 overflow-y-auto overscroll-contain">{children}</div>
        {footer && <div className="shrink-0 border-t border-line bg-surface p-3">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

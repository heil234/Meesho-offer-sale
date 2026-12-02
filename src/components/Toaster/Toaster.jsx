import { Link } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import { useToastStore } from '@/store/toastStore';

export default function Toaster() {
  const toast = useToastStore((s) => s.toast);
  const dismiss = useToastStore((s) => s.dismiss);

  return (
    <div aria-live="polite" role="status" className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
      {toast && (
        <div
          key={toast.id}
          className="pointer-events-auto absolute left-1/2 top-4 flex w-[calc(100%-32px)] max-w-sm -translate-x-1/2 animate-toast-in items-center gap-3 rounded-xl bg-ink px-4 py-3 text-sm text-white shadow-lift"
        >
          <CheckCircle2 className="h-5 w-5 shrink-0 text-success-soft" aria-hidden="true" />
          <span className="flex-1 font-semibold">{toast.message}</span>
          {toast.action && (
            <Link to={toast.action.to} onClick={dismiss} className="shrink-0 rounded font-extrabold text-primary-soft hover:underline">
              {toast.action.label}
            </Link>
          )}
        </div>
      )}
    </div>
  );
}

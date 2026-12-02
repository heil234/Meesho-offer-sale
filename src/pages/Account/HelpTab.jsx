import { ChevronDown, Mail, Phone } from 'lucide-react';
import { helpTopics } from '@/data/user';

export default function HelpTab() {
  return (
    <div className="space-y-5">
      <div className="divide-y divide-line rounded-xl border border-line">
        {helpTopics.map((t) => (
          <details key={t.q} className="group px-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-sm font-bold text-ink [&::-webkit-details-marker]:hidden">
              {t.q}
              <ChevronDown className="h-4 w-4 shrink-0 transition group-open:rotate-180" aria-hidden="true" />
            </summary>
            <p className="pb-4 text-sm text-ink-muted">{t.a}</p>
          </details>
        ))}
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <p className="flex items-center gap-3 rounded-xl bg-surface-muted p-4 text-sm">
          <Phone className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>
            <span className="block font-bold text-ink">Call us</span>
            <span className="text-ink-muted">1800-000-0000</span>
          </span>
        </p>
        <p className="flex items-center gap-3 rounded-xl bg-surface-muted p-4 text-sm">
          <Mail className="h-5 w-5 text-primary" aria-hidden="true" />
          <span>
            <span className="block font-bold text-ink">Email us</span>
            <span className="text-ink-muted">support@info.com</span>
          </span>
        </p>
      </div>
    </div>
  );
}

import { BadgePercent, RotateCcw } from 'lucide-react';

const USPS = [
  { title: '7 Days Easy Return', icon: RotateCcw },
  { title: 'Lowest Prices', icon: BadgePercent },
];

/** Trust badges row, inspired by marketplace value propositions. */
export default function UspStrip({ compact = false }) {
  return (
    <ul
      className={`grid grid-cols-2 divide-x divide-primary/15 rounded-xl bg-primary-soft ${compact ? 'py-2.5' : 'py-3 sm:py-4'}`}
    >
      {USPS.map(({ title, icon: Icon }) => (
        <li key={title} className="flex flex-col items-center gap-1 px-1.5 text-center sm:flex-row sm:justify-center sm:gap-2">
          <Icon className="h-5 w-5 shrink-0 text-primary sm:h-6 sm:w-6" aria-hidden="true" />
          <span className="text-[11px] font-bold leading-tight text-primary-dark sm:text-sm">{title}</span>
        </li>
      ))}
    </ul>
  );
}

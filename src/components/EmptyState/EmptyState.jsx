import { Link } from 'react-router-dom';

/** Friendly empty/zero state with an icon, message and optional call to action. */
export default function EmptyState({ icon: Icon, title, message, actionLabel, actionTo, children }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center animate-fade-up sm:py-20">
      <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-primary-soft">
        <Icon className="h-11 w-11 text-primary" strokeWidth={1.6} aria-hidden="true" />
      </div>
      <h2 className="text-xl font-extrabold text-ink">{title}</h2>
      {message && <p className="mt-2 max-w-sm text-sm text-ink-muted">{message}</p>}
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn-primary mt-6 min-w-[200px]">
          {actionLabel}
        </Link>
      )}
      {children}
    </div>
  );
}

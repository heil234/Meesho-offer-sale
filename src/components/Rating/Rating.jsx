import { Star } from 'lucide-react';
import { formatCount } from '@/utils/format';

const tone = (rating) => (rating >= 3.5 ? 'bg-success' : rating >= 3 ? 'bg-warning' : 'bg-error');

/** Compact rating pill, optionally followed by a review count. */
export default function Rating({ rating, reviews, size = 'sm' }) {
  const pill = size === 'lg' ? 'h-7 px-2.5 text-sm' : 'h-[22px] px-2 text-xs';
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      <span
        className={`inline-flex shrink-0 items-center gap-1 rounded-full font-bold text-white ${pill} ${tone(rating)}`}
        aria-label={`Rated ${rating.toFixed(1)} out of 5`}
      >
        {rating.toFixed(1)}
        <Star className={size === 'lg' ? 'h-3.5 w-3.5' : 'h-3 w-3'} fill="currentColor" strokeWidth={0} aria-hidden="true" />
      </span>
      {reviews !== undefined && (
        <span className={`truncate text-ink-subtle ${size === 'lg' ? 'text-sm' : 'text-xs'}`}>{formatCount(reviews)} Reviews</span>
      )}
    </div>
  );
}

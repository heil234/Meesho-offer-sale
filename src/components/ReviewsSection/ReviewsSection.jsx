import { useMemo, useState } from 'react';
import { Star, ThumbsUp, UserRound } from 'lucide-react';
import Rating from '@/components/Rating/Rating';
import { ratingBreakdown, reviewsFor } from '@/data/reviews';
import { formatCount } from '@/utils/format';

const BAR_COLOR = { 5: 'bg-success', 4: 'bg-success', 3: 'bg-warning', 2: 'bg-secondary', 1: 'bg-error' };

function ReviewCard({ review }) {
  const [liked, setLiked] = useState(false);
  return (
    <li className="border-b border-line py-4 last:border-b-0">
      <div className="flex items-center gap-2">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-surface-muted">
          <UserRound className="h-4 w-4 text-ink-subtle" aria-hidden="true" />
        </span>
        <span className="text-sm font-bold text-ink">{review.name}</span>
      </div>
      <div className="mt-2 flex items-center gap-2">
        <Rating rating={review.stars} />
        <span className="text-xs text-ink-subtle">Posted on {review.date}</span>
      </div>
      <p className="mt-2 text-sm text-ink-muted">{review.text}</p>
      <button
        type="button"
        onClick={() => setLiked((v) => !v)}
        aria-pressed={liked}
        className={`mt-2 inline-flex min-h-[32px] items-center gap-1.5 rounded-full px-2 text-xs font-semibold transition ${
          liked ? 'text-primary' : 'text-ink-subtle hover:text-ink'
        }`}
      >
        <ThumbsUp className={`h-3.5 w-3.5 ${liked ? 'fill-primary/20' : ''}`} aria-hidden="true" />
        Helpful ({review.helpful + (liked ? 1 : 0)})
      </button>
    </li>
  );
}

export default function ReviewsSection({ product }) {
  const reviews = useMemo(() => reviewsFor(product), [product]);
  const breakdown = useMemo(() => ratingBreakdown(product.rating), [product.rating]);

  return (
    <section aria-labelledby="reviews-title" className="card p-4 sm:p-6">
      <h2 id="reviews-title" className="text-lg font-extrabold text-ink">
        Product Ratings & Reviews
      </h2>
      <div className="mt-4 grid gap-6 sm:grid-cols-[auto_1fr] sm:items-center">
        <div className="text-center sm:pr-8">
          <p className="flex items-center justify-center gap-1 text-4xl font-extrabold text-success">
            {product.rating.toFixed(1)}
            <Star className="h-7 w-7" fill="currentColor" strokeWidth={0} aria-hidden="true" />
          </p>
          <p className="mt-1 text-xs text-ink-subtle">{formatCount(product.reviews)} Ratings,</p>
          <p className="text-xs text-ink-subtle">{formatCount(Math.round(product.reviews * 0.38))} Reviews</p>
        </div>
        <ul className="space-y-2" aria-label="Rating distribution">
          {breakdown.map((b) => (
            <li key={b.stars} className="flex items-center gap-3 text-xs">
              <span className="w-12 shrink-0 font-semibold text-ink-muted">{b.stars} star</span>
              <span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-muted">
                <span className={`block h-full rounded-full ${BAR_COLOR[b.stars]}`} style={{ width: `${b.pct}%` }} />
              </span>
              <span className="w-9 shrink-0 text-right text-ink-subtle">{b.pct}%</span>
            </li>
          ))}
        </ul>
      </div>
      <ul className="mt-4 border-t border-line">
        {reviews.map((r) => (
          <ReviewCard key={r.id} review={r} />
        ))}
      </ul>
    </section>
  );
}

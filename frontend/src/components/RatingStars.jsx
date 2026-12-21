import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, size = 'sm', interactive = false, onChange }) {
  const dim = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-4.5 w-4.5' : 'h-3.5 w-3.5';
  const rounded = Math.round(Number(rating || 0));

  return (
    <div className="inline-flex items-center gap-0.5" role={interactive ? 'radiogroup' : undefined} aria-label={interactive ? 'Select star rating' : `Rated ${rating} out of 5`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= rounded;
        if (interactive) {
          return (
            <button
              key={star}
              type="button"
              onClick={() => onChange?.(star)}
              aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
              className="rounded p-0.5 transition hover:scale-110 focus:outline-none focus:ring-2 focus:ring-brand-orange"
            >
              <Star className={`${dim} ${filled ? 'fill-amber-400 text-amber-400' : 'text-slate-300'}`} />
            </button>
          );
        }
        return (
          <Star
            key={star}
            className={`${dim} ${filled ? 'fill-amber-400 text-amber-400' : 'text-slate-200'}`}
          />
        );
      })}
    </div>
  );
}

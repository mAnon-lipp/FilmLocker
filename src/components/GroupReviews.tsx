import StarRatingDisplay from './StarRatingDisplay';
import type { SessionWithDetails } from '@/types/locker';

export default function GroupReviews({
  reviews,
  userCount,
}: {
  reviews: SessionWithDetails['reviews'];
  userCount: number;
}) {
  return (
    <section className="mt-4 border-t border-brown/20 pt-4">
      <h3 className="mb-2 text-xs font-bold">
        Avis du groupe · {reviews.length} / {userCount}
      </h3>
      {reviews.length === 0 ? (
        <p className="text-sm italic text-muted">
          Personne n&apos;a encore noté cette séance.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {reviews.map((review, index) => (
            <div
              key={review.id}
              className={`rounded-xl px-4 py-3 text-sm ${
                index % 2 === 0
                  ? 'bg-brown text-paper'
                  : 'bg-coral text-ink'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="font-bold">{review.user.name}</span>
                <StarRatingDisplay
                  value={review.rating}
                  emptyClassName="text-current"
                  filledClassName="text-current"
                />
              </div>
              {review.comment && (
                <p className="mt-1 whitespace-pre-line">{review.comment}</p>
              )}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

import { useState } from 'react';
import { upsertReview } from '@/app/actions/sessions';
import StarRatingInput from './StarRatingInput';
import type { SessionWithDetails, UserProfile } from '@/types/locker';

export default function SessionReviewForm({
  session,
  currentUser,
}: {
  session: SessionWithDetails;
  currentUser: UserProfile;
}) {
  const existingReview = session.reviews.find(
    (review) => review.userId === currentUser.id
  );
  const [rating, setRating] = useState(existingReview?.rating ?? 4);
  const [comment, setComment] = useState(existingReview?.comment ?? '');
  const [saving, setSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(session.status === 'ACTIVE');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      await upsertReview({
        sessionId: session.id,
        userId: currentUser.id,
        rating,
        comment,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="mt-4 border-t border-brown/20 pt-4">
      {!isEditing ? (
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded-full bg-coral px-4 py-2 text-sm font-bold text-ink transition hover:bg-coral/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown"
        >
          {existingReview ? 'Modifier mon avis' : 'Ajouter mon avis'}
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <span className="text-sm font-bold">
              {existingReview ? 'Modifier mon avis' : 'Ma note'}
            </span>
            <StarRatingInput value={rating} onChange={setRating} />
          </div>

          <label
            htmlFor={`review-comment-${session.id}`}
            className="mb-1 mt-4 block text-xs font-bold"
          >
            Mon avis
          </label>
          <textarea
            id={`review-comment-${session.id}`}
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Ton ressenti à chaud sur le film..."
            className="w-full resize-y rounded-xl border-2 border-brown bg-canvas px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          />

          <div className="mt-3 flex justify-end gap-2">
            {session.status === 'ARCHIVED' && (
              <button
                type="button"
                onClick={() => setIsEditing(false)}
                className="h-11 rounded-full px-4 text-sm font-bold text-brown transition hover:bg-canvas"
              >
                Annuler
              </button>
            )}
            <button
              type="submit"
              disabled={saving}
              className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
            >
              {saving ? 'Enregistrement...' : 'Enregistrer ma note'}
            </button>
          </div>
        </form>
      )}
    </section>
  );
}

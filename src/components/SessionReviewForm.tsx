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
    <form
      onSubmit={handleSubmit}
      className="mt-4 border-t border-brown/20 pt-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm font-bold">
          {existingReview
            ? `Modifier mon avis (${currentUser.name})`
            : 'Ma note'}
        </span>
        <StarRatingInput value={rating} onChange={setRating} />
      </div>

      <label className="mb-1 mt-4 block text-xs font-bold">Mon avis</label>
      <textarea
        rows={3}
        value={comment}
        onChange={(e) => setComment(e.target.value)}
        placeholder="Ton ressenti à chaud sur le film..."
        className="w-full resize-y rounded-xl border-2 border-brown bg-canvas px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
      />

      <div className="mt-3 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
        >
          {saving ? 'Enregistrement...' : 'Enregistrer ma note'}
        </button>
      </div>
    </form>
  );
}

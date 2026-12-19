import { useState } from 'react';
import { archiveSession, deleteSession } from '@/app/actions/sessions';
import { getAverageRating } from '@/lib/locker';
import type { SessionWithDetails, UserProfile } from '@/types/locker';
import GroupReviews from './GroupReviews';
import ModalFrame from './ModalFrame';
import SessionReviewForm from './SessionReviewForm';

export default function SessionDetailsModal({
  session,
  currentUser,
  userCount,
  onClose,
  onArchived,
  onDeleted,
}: {
  session: SessionWithDetails;
  currentUser: UserProfile;
  userCount: number;
  onClose: () => void;
  onArchived: () => void;
  onDeleted: () => void;
}) {
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const average = getAverageRating(session.reviews);

  const handleArchive = async () => {
    setArchiving(true);
    try {
      await archiveSession(session.id);
    } finally {
      setArchiving(false);
    }
    onArchived();
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      `Supprimer définitivement la séance "${session.movie.title}" et tous ses avis ?`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await deleteSession(session.id);
    } finally {
      setDeleting(false);
    }
    onDeleted();
  };

  return (
    <ModalFrame
      accentClassName="bg-coral"
      panelClassName="relative my-4 w-full max-w-dialog rounded-r-2xl rounded-bl-2xl bg-paper shadow-xl"
    >
      <div className="max-h-modal overflow-y-auto p-6 pt-8 sm:p-9">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0 flex-1">
            <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
              <span>
                {session.status === 'ACTIVE' ? 'Séance du' : 'Archivé · Vu le'}{' '}
                {new Date(session.watchedDate).toLocaleDateString('fr-FR')}
              </span>
              <span>·</span>
              <span>Sortie : {session.movie.releaseDate}</span>
            </div>
            <h2 className="font-serif text-4xl leading-none sm:text-5xl">
              {session.movie.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {session.movie.overview}
            </p>
            <div className="mt-3 flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-coral px-3 py-1 text-sm font-bold">
                Moyenne du groupe:{' '}
                {average ? `★ ${average} / 5` : 'En attente de notes'}
              </span>
              {session.status === 'ACTIVE' && (
                <button
                  type="button"
                  disabled={archiving}
                  onClick={handleArchive}
                  className="rounded-full bg-brown px-4 py-2 text-xs font-bold text-paper transition hover:bg-ink-soft disabled:opacity-50"
                >
                  {archiving ? 'Archivage...' : 'Clôturer la séance'}
                </button>
              )}
              <button
                type="button"
                disabled={deleting}
                onClick={handleDelete}
                className="px-1 py-2 text-xs font-bold text-wine underline disabled:opacity-50"
              >
                {deleting ? 'Suppression...' : 'Supprimer la séance'}
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer la fiche"
            className="shrink-0 text-2xl leading-none text-brown transition hover:text-red"
          >
            ✕
          </button>
        </div>

        <SessionReviewForm session={session} currentUser={currentUser} />
        <GroupReviews reviews={session.reviews} userCount={userCount} />
      </div>
    </ModalFrame>
  );
}

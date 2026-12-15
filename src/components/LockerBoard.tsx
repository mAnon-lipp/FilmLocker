'use client';

import { useState } from 'react';
import { UserProfile } from './ProfileGate';
import NewSessionModal from './NewSessionModal';
import EditProfileModal from './EditProfileModal';
import StarRatingInput from './StarRatingInput';
import {
  upsertReview,
  archiveSession,
  deleteSession,
} from '@/app/actions/sessions';

export type SessionWithDetails = {
  id: string;
  watchedDate: Date;
  status: string;
  movie: {
    id: string;
    tmdbId: number;
    title: string;
    overview: string;
    releaseDate: string;
    posterPath: string | null;
  };
  reviews: {
    id: string;
    rating: number;
    comment: string | null;
    userId: string;
    user: UserProfile;
  }[];
};

const FOLDER_COLORS = [
  'bg-brown text-paper border-brown',
  'bg-coral text-ink border-coral',
  'bg-wine text-paper border-wine',
  'bg-red text-paper border-red',
  'bg-blue text-ink border-blue',
];

const ARCHIVE_FOLDER_COLORS = [
  'bg-red text-paper',
  'bg-coral text-ink',
  'bg-brown text-paper',
  'bg-wine text-paper',
  'bg-ink text-paper',
  'bg-coral text-ink',
];

const ARCHIVE_TAB_POSITIONS = [
  'left-12',
  'left-1/4',
  'left-1/2',
  'left-1/4',
  'left-1/2',
  'left-3/4',
];

export default function LockerBoard({
  currentUser,
  users,
  sessions,
  onSwitchUser,
  onUpdateUser,
}: {
  currentUser: UserProfile;
  users: UserProfile[];
  sessions: SessionWithDetails[];
  onSwitchUser: () => void;
  onUpdateUser: (user: UserProfile) => void;
}) {
  const [activeTab, setActiveTab] = useState<'ACTIVE' | 'ARCHIVED'>('ACTIVE');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'RECENT' | 'OLDEST' | 'RATING' | 'TITLE'>(
    'RECENT'
  );

  const activeSessions = sessions.filter((s) => s.status === 'ACTIVE');
  const archivedSessions = sessions.filter((s) => s.status === 'ARCHIVED');

  const filteredArchivedSessions = archivedSessions
    .filter((s) =>
      s.movie.title.toLowerCase().includes(searchQuery.trim().toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'RECENT') {
        return (
          new Date(b.watchedDate).getTime() - new Date(a.watchedDate).getTime()
        );
      }
      if (sortBy === 'OLDEST') {
        return (
          new Date(a.watchedDate).getTime() - new Date(b.watchedDate).getTime()
        );
      }
      if (sortBy === 'RATING') {
        const avgA = a.reviews.length
          ? a.reviews.reduce((sum, r) => sum + r.rating, 0) / a.reviews.length
          : -1;
        const avgB = b.reviews.length
          ? b.reviews.reduce((sum, r) => sum + r.rating, 0) / b.reviews.length
          : -1;
        return avgB - avgA;
      }
      return a.movie.title.localeCompare(b.movie.title, 'fr');
    });

  const activeSession =
    sessions.find((s) => s.id === activeSessionId) || null;

  const myReview = activeSession?.reviews.find(
    (r) => r.userId === currentUser.id
  );

  const [rating, setRating] = useState<number>(4);
  const [comment, setComment] = useState<string>('');
  const [savingReview, setSavingReview] = useState(false);
  const [archiving, setArchiving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const openFolder = (session: SessionWithDetails) => {
    setActiveSessionId(session.id);
    const existing = session.reviews.find((r) => r.userId === currentUser.id);
    setRating(existing ? existing.rating : 4);
    setComment(existing?.comment || '');
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSession) return;
    setSavingReview(true);
    await upsertReview({
      sessionId: activeSession.id,
      userId: currentUser.id,
      rating,
      comment,
    });
    setSavingReview(false);
  };

  const handleArchive = async (sessionId: string) => {
    setArchiving(true);
    await archiveSession(sessionId);
    setArchiving(false);
    setActiveSessionId(null);
    setActiveTab('ARCHIVED');
  };

  const handleDelete = async (sessionId: string, title: string) => {
    const confirmed = window.confirm(
      `Supprimer définitivement la séance "${title}" et tous ses avis ?`
    );
    if (!confirmed) return;

    setDeleting(true);
    await deleteSession(sessionId);
    setDeleting(false);
    setActiveSessionId(null);
  };

  const getAverage = (reviews: SessionWithDetails['reviews']) => {
    if (reviews.length === 0) return null;
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return (sum / reviews.length).toFixed(1);
  };

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="relative z-30 border-b border-brown/15 bg-paper">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-6">
            <h1 className="font-serif text-3xl leading-none">FilmLocker</h1>

            <nav aria-label="Navigation principale" className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('ACTIVE')}
                className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'ACTIVE'
                    ? 'bg-coral text-ink'
                    : 'text-muted hover:bg-canvas'
                }`}
              >
                <span>Séances en cours</span>
                {activeSessions.length > 0 && (
                  <span className="text-xs font-bold">
                    {activeSessions.length}
                  </span>
                )}
              </button>

              <button
                onClick={() => setActiveTab('ARCHIVED')}
                className={`flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'ARCHIVED'
                    ? 'bg-coral text-ink'
                    : 'text-muted hover:bg-canvas'
                }`}
              >
                <span>Le Casier</span>
                <span className="text-xs font-bold">
                  {archivedSessions.length}
                </span>
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setIsNewModalOpen(true)}
              className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft"
            >
              + Lancer une séance
            </button>

            <button
              onClick={onSwitchUser}
              title="Changer de profil"
              className="flex items-center gap-2 rounded-full transition hover:opacity-80"
            >
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.name}
                  className="w-7 h-7 rounded-full object-cover"
                />
              ) : (
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-coral text-sm font-bold text-ink">
                  {currentUser.name.charAt(0).toUpperCase()}
                </span>
              )}
              <span className="hidden text-sm font-medium sm:inline">
                {currentUser.name}
              </span>
            </button>

            <button
              onClick={() => setIsEditProfileOpen(true)}
              title="Modifier mon profil"
              aria-label="Modifier mon profil"
              className="rounded-full p-2 text-brown transition hover:bg-coral"
            >
              ✎
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        {activeTab === 'ACTIVE' && (
          <div>
            <div className="mb-6">
              <h2 className="font-serif text-5xl leading-none sm:text-6xl">
                Séances en cours
              </h2>
              <p className="mt-2 text-sm text-muted">
                Clique sur une séance pour déposer ta note et ton avis, puis range-la dans le casier quand tout le monde a voté.
              </p>
            </div>

            {activeSessions.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-brown/40 py-20 text-center">
                <p className="mb-4 text-lg text-muted">
                  Aucune séance en cours pour le moment.
                </p>
                <button
                  onClick={() => setIsNewModalOpen(true)}
                  className="rounded-full bg-brown px-5 py-3 font-bold text-paper transition hover:bg-ink-soft"
                >
                  Lancer une séance maintenant
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-3">
                {activeSessions.map((session, sessionIndex) => {
                  const folderColor =
                    FOLDER_COLORS[sessionIndex % FOLDER_COLORS.length];
                  const hasVoted = session.reviews.some(
                    (r) => r.userId === currentUser.id
                  );

                  return (
                    <button
                      type="button"
                      key={session.id}
                      onClick={() => openFolder(session)}
                      className={`group relative mt-7 flex w-full cursor-pointer gap-4 rounded-r-2xl rounded-bl-2xl border-t-0 p-4 pt-5 text-left transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brown ${folderColor}`}
                    >
                      <div
                        aria-hidden="true"
                        className={`absolute -top-7 left-0 h-7 w-24 rounded-t-xl border-x border-t ${folderColor}`}
                      />
                      {session.movie.posterPath ? (
                        <img
                          src={session.movie.posterPath}
                          alt={session.movie.title}
                          className="h-36 w-24 shrink-0 rounded-md object-cover"
                        />
                      ) : (
                        <div className="flex h-36 w-24 shrink-0 items-end rounded-md bg-paper p-2 font-serif text-xl leading-none text-brown">
                          {session.movie.title}
                        </div>
                      )}

                      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
                        <h3 className="line-clamp-2 font-serif text-3xl leading-tight">
                          {session.movie.title}
                        </h3>
                        <span className="text-xs">
                          Lancée le{' '}
                          {new Date(session.watchedDate).toLocaleDateString(
                            'fr-FR',
                            { day: 'numeric', month: 'short' }
                          )}
                        </span>
                        <span className="text-xs font-bold">
                          {session.reviews.length} / {users.length} ont noté
                        </span>
                        <div className="mt-auto flex w-full items-center justify-between gap-2 pt-2">
                          {hasVoted && (
                            <span className="text-xs font-semibold">
                              Avis déposé ✓
                            </span>
                          )}
                          {!hasVoted && (
                            <span className="text-xs font-semibold">
                              À noter
                            </span>
                          )}
                          <span className="rounded-full bg-paper px-3 py-2 text-xs font-bold text-brown transition group-hover:bg-canvas">
                            {hasVoted ? 'Modifier mon avis' : 'Donner mon avis'}
                          </span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {activeTab === 'ARCHIVED' && (
          <div>
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-5xl leading-none sm:text-6xl">
                  Le Casier
                </h2>
                <p className="mt-2 text-sm text-muted">
                  Tous nos films déjà vus et notés, classés par dossier.
                </p>
              </div>

              {archivedSessions.length > 0 && (
                <div className="flex flex-wrap items-center gap-3">
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Rechercher un dossier..."
                    className="h-11 rounded-full border-2 border-brown bg-canvas px-4 text-sm text-ink placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-coral"
                  />

                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    aria-label="Trier les dossiers"
                    className="h-11 rounded-full border-2 border-brown bg-canvas px-4 text-sm text-ink focus:outline-none focus:ring-2 focus:ring-coral"
                  >
                    <option value="RECENT">Plus récents</option>
                    <option value="OLDEST">Plus anciens</option>
                    <option value="RATING">Meilleure note ★</option>
                    <option value="TITLE">Ordre alphabétique (A-Z)</option>
                  </select>
                </div>
              )}
            </div>

            {archivedSessions.length === 0 ? (
              <div className="rounded-2xl border-2 border-dashed border-brown/40 py-20 text-center">
                <p className="text-lg text-muted">
                  Aucun dossier archivé dans le casier pour l&apos;instant.
                </p>
                <p className="mt-1 text-sm text-muted">
                  Termine une séance en cours et clique sur &quot;Ranger dans le casier&quot; pour la voir apparaître ici.
                </p>
              </div>
            ) : filteredArchivedSessions.length === 0 ? (
              <div className="rounded-2xl border border-brown/30 py-16 text-center">
                <p className="text-muted">
                  Aucun dossier ne correspond à &quot;{searchQuery}&quot;.
                </p>
              </div>
            ) : (
              <div className="-mx-6 pt-5">
                {filteredArchivedSessions.map((session, idx) => {
                  const avg = getAverage(session.reviews);
                  const colorClass =
                    ARCHIVE_FOLDER_COLORS[idx % ARCHIVE_FOLDER_COLORS.length];
                  const tabPosition =
                    ARCHIVE_TAB_POSITIONS[idx % ARCHIVE_TAB_POSITIONS.length];
                  const watchedStr = new Date(
                    session.watchedDate
                  ).toLocaleDateString('fr-FR', {
                    day: 'numeric',
                    month: 'short',
                  });

                  return (
                    <button
                      type="button"
                      key={session.id}
                      onClick={() => openFolder(session)}
                      className="group relative -mt-14 block h-36 w-full cursor-pointer p-0 text-left transition-transform duration-500 ease-in-out hover:-translate-y-8 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown first:mt-0"
                    >
                      <div
                        className={`absolute -top-7 h-7 w-28 rounded-t-xl border-x border-t ${colorClass} ${tabPosition}`}
                      />
                      <div className={`flex h-full items-center px-6 py-5 ${colorClass}`}>
                        <div className="flex min-w-0 flex-1 flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                          <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                            <h3 className="truncate font-serif text-3xl leading-none sm:text-4xl">
                              {session.movie.title}
                            </h3>
                            <p className="shrink-0 text-xs opacity-80 sm:text-sm">
                              Clôturée le {watchedStr}
                            </p>
                          </div>

                          <div className="flex shrink-0 items-center gap-3 text-sm font-bold">
                            <span aria-label={`Note du groupe ${avg || 'non notée'} sur 5`}>
                              {'★'.repeat(Math.round(Number(avg) || 0))}
                              {'☆'.repeat(5 - Math.round(Number(avg) || 0))}
                            </span>
                            <span>{avg ? `${avg} / 5` : 'Non noté'}</span>
                          </div>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </main>

      {/* Modale lancement de séance */}
      {isNewModalOpen && (
        <NewSessionModal
          onClose={() => {
            setIsNewModalOpen(false);
            setActiveTab('ACTIVE');
          }}
        />
      )}

      {/* Modale édition de profil */}
      {isEditProfileOpen && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setIsEditProfileOpen(false)}
          onUpdated={(updated) => onUpdateUser(updated)}
        />
      )}

      {/* Modale ouverte (Séance en cours ou Dossier du Casier) */}
      {activeSession && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-soft p-4 text-ink">
          <div className="relative my-4 w-full max-w-dialog rounded-r-2xl rounded-bl-2xl bg-paper shadow-xl">
            <span
              aria-hidden="true"
              className="absolute -top-7 left-0 h-7 w-28 rounded-t-xl bg-coral"
            />
            <div className="max-h-modal overflow-y-auto p-6 pt-8 sm:p-9">
              <div className="flex items-start justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div className="mb-1 flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-muted">
                  <span>
                    {activeSession.status === 'ACTIVE'
                      ? 'Séance du'
                      : 'Archivé · Vu le'}{' '}
                    {new Date(activeSession.watchedDate).toLocaleDateString(
                      'fr-FR'
                    )}
                  </span>
                  <span>·</span>
                  <span>Sortie : {activeSession.movie.releaseDate}</span>
                </div>
                <h2 className="font-serif text-4xl leading-none sm:text-5xl">
                  {activeSession.movie.title}
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {activeSession.movie.overview}
                </p>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-2 rounded-full bg-coral px-3 py-1 text-sm font-bold">
                    Moyenne du groupe:{' '}
                    {getAverage(activeSession.reviews)
                      ? `★ ${getAverage(activeSession.reviews)} / 5`
                      : 'En attente de notes'}
                  </span>
                  {activeSession.status === 'ACTIVE' && (
                    <button
                      type="button"
                      disabled={archiving}
                      onClick={() => handleArchive(activeSession.id)}
                      className="rounded-full bg-brown px-4 py-2 text-xs font-bold text-paper transition hover:bg-ink-soft disabled:opacity-50"
                    >
                      {archiving
                        ? 'Archivage...'
                        : 'Clôturer la séance'}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={deleting}
                    onClick={() =>
                      handleDelete(activeSession.id, activeSession.movie.title)
                    }
                    className="px-1 py-2 text-xs font-bold text-wine underline disabled:opacity-50"
                  >
                    {deleting ? 'Suppression...' : 'Supprimer la séance'}
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setActiveSessionId(null)}
                aria-label="Fermer la fiche"
                className="shrink-0 text-2xl leading-none text-brown transition hover:text-red"
              >
                ✕
              </button>
            </div>

            <form
              onSubmit={handleSaveReview}
              className="mt-4 border-t border-brown/20 pt-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="text-sm font-bold">
                  {myReview
                    ? `Modifier mon avis (${currentUser.name})`
                    : `Ma note`}
                </span>
                <StarRatingInput value={rating} onChange={setRating} />
              </div>

              <label className="mb-1 mt-4 block text-xs font-bold">
                Mon avis
              </label>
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
                  disabled={savingReview}
                  className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {savingReview ? 'Enregistrement...' : 'Enregistrer ma note'}
                </button>
              </div>
            </form>

            <div className="mt-4 border-t border-brown/20 pt-4">
              <h3 className="mb-2 text-xs font-bold">
                Avis du groupe · {activeSession.reviews.length} / {users.length}
              </h3>
              {activeSession.reviews.length === 0 ? (
                <p className="text-sm italic text-muted">
                  Personne n&apos;a encore noté cette séance.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {activeSession.reviews.map((rev, index) => (
                    <div
                      key={rev.id}
                      className={`rounded-xl px-4 py-3 text-sm ${
                        index % 2 === 0
                          ? 'bg-brown text-paper'
                          : 'bg-coral text-ink'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-3">
                        <span className="font-bold">{rev.user.name}</span>
                        <span aria-label={`${rev.rating} sur 5`}>
                          {'★'.repeat(Math.round(rev.rating))}
                          {'☆'.repeat(5 - Math.round(rev.rating))}
                        </span>
                      </div>
                      {rev.comment && (
                        <p className="mt-1 whitespace-pre-line">{rev.comment}</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import { searchTmdbMovies, createSession } from '@/app/actions/sessions';
import type { TmdbMovieSelection } from '@/types/locker';
import ModalFrame from './ModalFrame';

function formatLocalDateInput(date: Date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 10);
}

function formatLocalDateTimeInput(date: Date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 16);
}

export default function NewSessionModal({
  onClose,
  initialStatus,
  initialMovie = null,
}: {
  onClose: () => void;
  initialStatus: 'ACTIVE' | 'UPCOMING';
  initialMovie?: TmdbMovieSelection | null;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbMovieSelection[]>([]);
  const [selectedMovie, setSelectedMovie] =
    useState<TmdbMovieSelection | null>(initialMovie);
  const [watchedDate, setWatchedDate] = useState(
    formatLocalDateInput(new Date())
  );
  const [scheduledAt, setScheduledAt] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(20, 30, 0, 0);
    return formatLocalDateTimeInput(tomorrow);
  });
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState('1440');
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        return;
      }
      setSearching(true);
      const movies = await searchTmdbMovies(query);
      setResults(movies);
      setSearching(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [query]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMovie) return;
    setSaving(true);
    setError(null);
    try {
      await createSession({
        watchedDate:
          initialStatus === 'UPCOMING'
            ? new Date(scheduledAt).toISOString()
            : new Date(`${watchedDate}T12:00:00`).toISOString(),
        status: initialStatus,
        reminderMinutesBefore:
          initialStatus === 'UPCOMING'
            ? reminderMinutesBefore === 'none'
              ? null
              : Number(reminderMinutesBefore)
            : undefined,
        movie: selectedMovie,
      });
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Impossible d’enregistrer la séance.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame accentClassName="bg-brown">
      <div className="mb-5">
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-6 top-6 text-xl text-brown transition hover:text-red"
        >
          ✕
        </button>
        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
          {initialStatus === 'UPCOMING'
            ? 'Planifier une séance'
            : 'Lancer une séance'}
        </h2>
        <p className="text-sm text-muted">
          {initialStatus === 'UPCOMING'
            ? 'Choisissez un film et la date de votre soirée.'
            : 'Cherchez un film dans la base TMDB.'}
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {!selectedMovie ? (
          <div>
            <label className="mb-1 block text-xs font-bold">Film</label>
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher un film..."
              className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
            />

            {searching && (
              <p className="mt-2 text-xs text-muted">Recherche...</p>
            )}

            <div className="mt-3 max-h-64 space-y-2 overflow-y-auto">
              {results.map((movie) => (
                <button
                  type="button"
                  key={movie.tmdbId}
                  onClick={() => setSelectedMovie(movie)}
                  className="flex w-full items-center gap-3 rounded-xl bg-paper-deep p-3 text-left transition hover:bg-coral"
                >
                  {movie.posterPath ? (
                    <img
                      src={movie.posterPath}
                      alt={movie.title}
                      className="h-14 w-10 rounded object-cover"
                    />
                  ) : (
                    <div className="flex h-14 w-10 items-center justify-center rounded bg-wine text-xs text-paper">
                      ?
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-serif text-2xl leading-none">
                      {movie.title}
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      {movie.releaseDate?.slice(0, 4) || 'N/A'}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex items-start gap-4 rounded-xl bg-coral p-3">
            {selectedMovie.posterPath && (
              <img
                src={selectedMovie.posterPath}
                alt={selectedMovie.title}
                className="h-24 w-16 rounded-lg object-cover"
              />
            )}
            <div className="flex-1">
              <div className="flex items-start justify-between">
                <h3 className="font-serif text-2xl leading-tight">
                  {selectedMovie.title}
                </h3>
                <button
                  type="button"
                  onClick={() => setSelectedMovie(null)}
                  className="text-xs font-bold text-brown underline"
                >
                  Changer
                </button>
              </div>
              <p className="mb-1 text-xs text-muted">
                Sorti le {selectedMovie.releaseDate}
              </p>
              <p className="line-clamp-3 text-xs text-ink">
                {selectedMovie.overview}
              </p>
            </div>
          </div>
        )}

        {initialStatus === 'UPCOMING' ? (
          <>
            <div className="mt-4">
              <label className="mb-1 block text-xs font-bold">
                Date et heure de la séance
              </label>
              <input
                type="datetime-local"
                required
                min={formatLocalDateTimeInput(new Date())}
                value={scheduledAt}
                onChange={(e) => setScheduledAt(e.target.value)}
                className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              />
            </div>
            <div className="mt-4">
              <label
                htmlFor="session-reminder"
                className="mb-1 block text-xs font-bold"
              >
                Rappel
              </label>
              <select
                id="session-reminder"
                value={reminderMinutesBefore}
                onChange={(e) => setReminderMinutesBefore(e.target.value)}
                className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              >
                <option value="1440">La veille</option>
                <option value="60">1 heure avant</option>
                <option value="none">Aucun rappel</option>
              </select>
            </div>
          </>
        ) : (
          <div className="mt-4">
            <label className="mb-1 block text-xs font-bold">
              Date du visionnage
            </label>
            <input
              type="date"
              required
              value={watchedDate}
              onChange={(e) => setWatchedDate(e.target.value)}
              className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
            />
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-sm font-medium text-red">
            {error}
          </p>
        )}

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 px-5 font-bold text-brown"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={!selectedMovie || saving}
            className="h-12 rounded-full bg-brown px-6 font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
          >
            {saving
              ? initialStatus === 'UPCOMING'
                ? 'Planification...'
                : 'Ouverture...'
              : initialStatus === 'UPCOMING'
                ? 'Planifier la séance'
                : 'Ouvrir la séance'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
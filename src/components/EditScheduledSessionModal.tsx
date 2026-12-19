'use client';

import { useEffect, useState } from 'react';
import {
  searchTmdbMovies,
  updateScheduledSession,
} from '@/app/actions/sessions';
import type {
  SessionWithDetails,
  TmdbMovieSelection,
} from '@/types/locker';
import ModalFrame from './ModalFrame';

function formatLocalDateTimeInput(date: Date) {
  const offsetDate = new Date(date.getTime() - date.getTimezoneOffset() * 60_000);
  return offsetDate.toISOString().slice(0, 16);
}

export default function EditScheduledSessionModal({
  session,
  onClose,
}: {
  session: SessionWithDetails;
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbMovieSelection[]>([]);
  const [selectedMovie, setSelectedMovie] =
    useState<TmdbMovieSelection | null>({
      tmdbId: session.movie.tmdbId,
      title: session.movie.title,
      overview: session.movie.overview,
      releaseDate: session.movie.releaseDate,
      posterPath: session.movie.posterPath,
    });
  const [scheduledAt, setScheduledAt] = useState(() =>
    formatLocalDateTimeInput(new Date(session.watchedDate))
  );
  const [reminderMinutesBefore, setReminderMinutesBefore] = useState(
    session.reminderMinutesBefore === null
      ? 'none'
      : String(session.reminderMinutesBefore)
  );
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) {
        if (active) setResults([]);
        return;
      }

      setSearching(true);
      try {
        const movies = await searchTmdbMovies(query);
        if (active) setResults(movies);
      } catch (searchError) {
        if (active) {
          setSearchError(
            searchError instanceof Error
              ? searchError.message
              : 'Impossible de rechercher les films.'
          );
        }
      } finally {
        if (active) setSearching(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!selectedMovie) return;

    setSaving(true);
    setError(null);
    try {
      await updateScheduledSession({
        sessionId: session.id,
        watchedDate: new Date(scheduledAt).toISOString(),
        reminderMinutesBefore:
          reminderMinutesBefore === 'none'
            ? null
            : Number(reminderMinutesBefore),
        movie: selectedMovie,
      });
      onClose();
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : 'Impossible de modifier la séance.'
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame
      accentClassName="bg-coral"
      panelClassName="relative my-8 w-full max-w-dialog rounded-r-2xl rounded-bl-2xl bg-paper p-6 pt-8 shadow-xl sm:p-9"
    >
      <div className="mb-5">
        <button
          type="button"
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-6 top-6 text-xl text-brown transition hover:text-red"
        >
          ✕
        </button>
        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
          Modifier la séance
        </h2>
        <p className="text-sm text-muted">
          Modifiez le film, la date, l&apos;heure ou le rappel.
        </p>
      </div>

      <form onSubmit={handleSubmit}>
        {!selectedMovie ? (
          <div>
            <label
              htmlFor="edit-session-movie"
              className="mb-1 block text-xs font-bold"
            >
              Rechercher un film
            </label>
            <input
              id="edit-session-movie"
              type="text"
              autoFocus
              value={query}
              onChange={(event) => {
                setQuery(event.target.value);
                setSearchError(null);
              }}
              placeholder="Rechercher un film..."
              className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
            />
            {searchError && (
              <p role="alert" className="mt-2 text-sm text-red">
                {searchError}
              </p>
            )}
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
            <div className="min-w-0 flex-1">
              <div className="flex items-start justify-between gap-2">
                <h3 className="font-serif text-2xl leading-tight">
                  {selectedMovie.title}
                </h3>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMovie(null);
                    setQuery(selectedMovie.title);
                  }}
                  className="shrink-0 text-xs font-bold text-brown underline"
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

        <div className="mt-4">
          <label
            htmlFor="edit-session-date"
            className="mb-1 block text-xs font-bold"
          >
            Date et heure de la séance
          </label>
          <input
            id="edit-session-date"
            type="datetime-local"
            required
            min={formatLocalDateTimeInput(new Date())}
            value={scheduledAt}
            onChange={(event) => setScheduledAt(event.target.value)}
            className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          />
        </div>

        <div className="mt-4">
          <label
            htmlFor="edit-session-reminder"
            className="mb-1 block text-xs font-bold"
          >
            Rappel visuel dans l&apos;application
          </label>
          <select
            id="edit-session-reminder"
            value={reminderMinutesBefore}
            onChange={(event) => setReminderMinutesBefore(event.target.value)}
            className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          >
            <option value="1440">La veille</option>
            <option value="60">1 heure avant</option>
            <option value="none">Aucun rappel</option>
          </select>
        </div>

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
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}

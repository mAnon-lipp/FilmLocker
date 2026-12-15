'use client';

import { useState, useEffect } from 'react';
import { searchTmdbMovies, createSession } from '@/app/actions/sessions';

type TmdbMovie = {
  tmdbId: number;
  title: string;
  overview: string;
  releaseDate: string;
  posterPath: string | null;
};

export default function NewSessionModal({
  onClose,
}: {
  onClose: () => void;
}) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbMovie[]>([]);
  const [selectedMovie, setSelectedMovie] = useState<TmdbMovie | null>(null);
  const [watchedDate, setWatchedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [searching, setSearching] = useState(false);
  const [saving, setSaving] = useState(false);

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
    await createSession({ watchedDate, movie: selectedMovie });
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-soft p-4 text-ink">
      <div className="relative my-8 w-full max-w-dialog rounded-r-2xl rounded-bl-2xl bg-paper p-6 pt-8 shadow-xl sm:p-9">
        <span
          aria-hidden="true"
          className="absolute -top-7 left-0 h-7 w-28 rounded-t-xl bg-brown"
        />
        <div className="mb-5">
          <button
            onClick={onClose}
            aria-label="Fermer"
            className="absolute right-6 top-6 text-xl text-brown transition hover:text-red"
          >
            ✕
          </button>
          <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
            Lancer une séance
          </h2>
          <p className="text-sm text-muted">
            Cherchez un film dans la base TMDB.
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
                    <div className="flex-1 min-w-0">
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
                <div className="flex justify-between items-start">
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
              {saving ? 'Ouverture...' : 'Ouvrir la séance'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  addWatchlistMovie,
  removeWatchlistEntry,
  toggleWatchlistVote,
} from '@/app/actions/watchlist';
import {
  getTmdbMovieDetails,
  searchTmdbMovies,
} from '@/app/actions/sessions';
import type {
  TmdbMovieSelection,
  UserProfile,
  WatchlistEntryWithDetails,
} from '@/types/locker';

type TmdbMovie = Omit<WatchlistEntryWithDetails['movie'], 'id'>;
type WatchlistFilter = 'ALL' | 'POPULAR' | 'UNVOTED' | 'MINE';
type MovieDetails = {
  genres: string[];
  certification: string | null;
  certificationCountry: string | null;
  keywords: string[];
};

const FILTERS: { id: WatchlistFilter; label: string }[] = [
  { id: 'ALL', label: 'Tous' },
  { id: 'POPULAR', label: 'Les plus votés' },
  { id: 'UNVOTED', label: 'Pas encore votés' },
  { id: 'MINE', label: 'Mes propositions' },
];

export default function WatchlistPanel({
  entries,
  currentUser,
  onLaunchNow,
  onSchedule,
}: {
  entries: WatchlistEntryWithDetails[];
  currentUser: UserProfile;
  onLaunchNow: (movie: TmdbMovieSelection) => void;
  onSchedule: (movie: TmdbMovieSelection) => void;
}) {
  const [filter, setFilter] = useState<WatchlistFilter>('ALL');
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<TmdbMovie[]>([]);
  const [searching, setSearching] = useState(false);
  const [savingMovieId, setSavingMovieId] = useState<number | null>(null);
  const [busyEntryId, setBusyEntryId] = useState<string | null>(null);
  const [selectedEntryId, setSelectedEntryId] = useState<string | null>(null);
  const [sessionChoiceEntry, setSessionChoiceEntry] =
    useState<WatchlistEntryWithDetails | null>(null);
  const [details, setDetails] = useState<MovieDetails | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [randomEntryId, setRandomEntryId] = useState<string | null>(null);
  const [error, setError] = useState('');
  const [detailsError, setDetailsError] = useState('');
  const detailsRequest = useRef(0);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      if (query.trim().length < 2) {
        setResults([]);
        setSearching(false);
        return;
      }

      setSearching(true);
      try {
        const movies = await searchTmdbMovies(query);
        if (active) setResults(movies);
      } catch {
        if (active) setError('La recherche TMDB a échoué. Réessaie.');
      } finally {
        if (active) setSearching(false);
      }
    }, 350);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [query]);

  const selectedEntry =
    entries.find((entry) => entry.id === selectedEntryId) ?? null;

  const visibleEntries = useMemo(() => {
    const filtered = entries.filter((entry) => {
      if (filter === 'POPULAR') return entry.votes.length > 0;
      if (filter === 'UNVOTED') {
        return !entry.votes.some((vote) => vote.userId === currentUser.id);
      }
      if (filter === 'MINE') return entry.proposedBy.id === currentUser.id;
      return true;
    });

    return filter === 'POPULAR'
      ? [...filtered].sort((a, b) => b.votes.length - a.votes.length)
      : filtered;
  }, [entries, filter, currentUser.id]);

  const randomEntry =
    entries.find((entry) => entry.id === randomEntryId) ?? null;

  const handleOpenDetails = (entry: WatchlistEntryWithDetails) => {
    const requestId = ++detailsRequest.current;
    setError('');
    setDetailsError('');
    setDetails(null);
    setLoadingDetails(true);
    setSelectedEntryId(entry.id);
    getTmdbMovieDetails(entry.movie.tmdbId)
      .then((movieDetails) => {
        if (requestId === detailsRequest.current) setDetails(movieDetails);
      })
      .catch(() => {
        if (requestId === detailsRequest.current) {
          setDetailsError('Les détails TMDB de ce film sont indisponibles.');
        }
      })
      .finally(() => {
        if (requestId === detailsRequest.current) setLoadingDetails(false);
      });
  };

  const handleCloseDetails = () => {
    detailsRequest.current += 1;
    setSelectedEntryId(null);
    setDetails(null);
    setLoadingDetails(false);
    setDetailsError('');
  };

  const handleAddMovie = async (movie: TmdbMovie) => {
    setSavingMovieId(movie.tmdbId);
    setError('');
    try {
      await addWatchlistMovie(currentUser.id, movie);
      setQuery('');
      setResults([]);
    } catch {
      setError('Impossible d’ajouter ce film. Réessaie.');
    } finally {
      setSavingMovieId(null);
    }
  };

  const handleVote = async (entry: WatchlistEntryWithDetails) => {
    setBusyEntryId(entry.id);
    setError('');
    try {
      await toggleWatchlistVote(entry.id, currentUser.id);
    } catch {
      setError('Impossible d’enregistrer ton vote. Réessaie.');
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleRemove = async (entry: WatchlistEntryWithDetails) => {
    const confirmed = window.confirm(
      `Retirer « ${entry.movie.title} » de la liste commune ?`
    );
    if (!confirmed) return;

    setBusyEntryId(entry.id);
    setError('');
    setDetailsError('');
    try {
      await removeWatchlistEntry(entry.id);
      if (randomEntryId === entry.id) setRandomEntryId(null);
      if (selectedEntryId === entry.id) handleCloseDetails();
    } catch {
      const message = 'Impossible de retirer ce film de la liste. Réessaie.';
      if (selectedEntryId === entry.id) setDetailsError(message);
      else setError(message);
    } finally {
      setBusyEntryId(null);
    }
  };

  const handleDraw = () => {
    if (entries.length === 0) return;
    const candidates = entries.filter((entry) => entry.id !== randomEntryId);
    const pool = candidates.length > 0 ? candidates : entries;
    setRandomEntryId(pool[Math.floor(Math.random() * pool.length)].id);
  };

  return (
    <section>
      <div className="mb-6">
        <h2 className="font-serif text-5xl leading-none sm:text-6xl">
          À voir ensemble
        </h2>
        <p className="mt-2 text-sm text-muted">
          Le catalogue du club : votez pour vos films, ou laissez le hasard
          décider.
        </p>
      </div>

      {error && (
        <p role="alert" className="mb-4 rounded-xl bg-red/10 p-3 text-sm text-red">
          {error}
        </p>
      )}

      <div className="grid items-start gap-8 xl:grid-cols-12">
        <div className="min-w-0 xl:col-span-8">
          <div
            role="tablist"
            aria-label="Filtrer la watchlist"
            className="flex flex-wrap gap-1"
          >
            {FILTERS.map((item) => (
              <button
                type="button"
                role="tab"
                aria-selected={filter === item.id}
                key={item.id}
                onClick={() => setFilter(item.id)}
                className={`rounded-t-xl border border-b-0 border-brown/30 px-3 py-2 text-xs font-bold transition sm:px-4 sm:text-sm ${
                  filter === item.id
                    ? 'bg-canvas text-ink'
                    : 'bg-paper-deep text-muted hover:bg-coral'
                }`}
              >
                {item.label}
                {item.id === 'ALL' ? ` · ${entries.length}` : ''}
              </button>
            ))}
          </div>

          <div className="overflow-hidden rounded-b-2xl rounded-tr-2xl border border-brown/30 bg-canvas">
            <div className="hidden grid-cols-12 items-center gap-3 border-b-2 border-brown px-4 py-2 text-xs tracking-widest text-muted sm:grid sm:px-5">
              <span className="col-span-1">N°</span>
              <span className="col-span-1" />
              <span className="col-span-4">FILM</span>
              <span className="col-span-1 text-center">VOTES</span>
              <span className="col-span-3" />
              <span className="col-span-1" />
              <span className="col-span-1" />
            </div>

            {visibleEntries.length === 0 ? (
              <p className="px-5 py-12 text-center text-sm text-muted">
                {entries.length === 0
                  ? 'La liste est vide. Proposez votre premier film !'
                  : 'Aucun film dans cette catégorie.'}
              </p>
            ) : (
              visibleEntries.map((entry, index) => {
                const hasVoted = entry.votes.some(
                  (vote) => vote.userId === currentUser.id
                );
                const isDrawn = entry.id === randomEntryId;

                return (
                  <div
                    key={entry.id}
                    className={`grid grid-cols-4 items-center gap-3 border-b border-dashed border-brown/30 px-3 py-3 last:border-b-0 sm:grid-cols-12 sm:gap-3 sm:px-4 ${
                      isDrawn ? 'bg-coral' : ''
                    }`}
                  >
                    <span className="hidden font-serif text-3xl text-muted sm:col-span-1 sm:block">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(entry)}
                      aria-label={`Voir les détails de ${entry.movie.title}`}
                      className="col-span-1 flex h-16 w-11 items-end overflow-hidden rounded bg-paper-deep focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown sm:col-span-1"
                    >
                      {entry.movie.posterPath ? (
                        <img
                          src={entry.movie.posterPath}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="p-1 font-serif text-lg leading-none text-brown">
                          {entry.movie.title.charAt(0)}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenDetails(entry)}
                      className="col-span-2 min-w-0 text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown sm:col-span-4"
                    >
                      <span className="block truncate font-serif text-2xl leading-tight sm:text-3xl">
                        {entry.movie.title}
                      </span>
                      <span className="block truncate text-xs text-muted">
                        {entry.movie.releaseDate?.slice(0, 4) || 'Année inconnue'}
                        {' · proposé par '}
                        {entry.proposedBy.name}
                        {isDrawn ? ' · 🎲 Tiré au sort' : ''}
                      </span>
                    </button>
                    <span className="col-span-1 text-center">
                      <span className="block font-serif text-3xl leading-none">
                        {entry.votes.length}
                      </span>
                      <span className="text-xs tracking-wider text-muted">
                        VOTES
                      </span>
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleVote(entry)}
                      disabled={busyEntryId === entry.id}
                      className={`col-span-2 row-start-2 justify-self-start h-9 rounded-full px-3 text-xs font-bold transition disabled:opacity-50 sm:col-span-3 sm:row-auto ${
                        hasVoted
                          ? 'border-2 border-brown text-brown'
                          : 'bg-brown text-paper hover:bg-ink-soft'
                      }`}
                    >
                      {hasVoted ? '✓ Voté' : '🙋 Moi aussi'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setSessionChoiceEntry(entry)}
                      disabled={busyEntryId === entry.id}
                      aria-label={`Choisir comment démarrer ${entry.movie.title}`}
                      title="Lancer maintenant ou planifier"
                      className="col-start-3 row-start-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-ink text-sm transition hover:bg-coral disabled:opacity-50 sm:col-span-1 sm:col-start-auto sm:row-auto"
                    >
                      ▶
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleRemove(entry)}
                      disabled={busyEntryId === entry.id}
                      aria-label={`Retirer ${entry.movie.title} de la liste`}
                      title="Retirer de la liste"
                      className="col-start-4 row-start-2 flex h-9 w-9 items-center justify-center rounded-full border-2 border-red text-sm text-red transition hover:bg-red hover:text-paper disabled:opacity-50 sm:col-span-1 sm:col-start-auto sm:row-auto"
                    >
                      ✕
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>

        <aside className="space-y-5 xl:col-span-4">
          <div className="relative rounded-2xl bg-brown p-5 text-paper sm:p-6">
            <p className="text-xs tracking-widest text-paper-deep">
              TIRAGE AU SORT
            </p>
            {randomEntry ? (
              <>
                <p className="mt-3 font-serif text-5xl leading-none">
                  {randomEntry.movie.title}
                </p>
                <p className="mt-2 text-sm text-paper-deep">
                  {randomEntry.movie.releaseDate?.slice(0, 4) || 'Année inconnue'}
                  {' · '}
                  {randomEntry.votes.length} vote
                  {randomEntry.votes.length === 1 ? '' : 's'}
                </p>
                <button
                  type="button"
                  onClick={() => setSessionChoiceEntry(randomEntry)}
                  disabled={busyEntryId === randomEntry.id}
                  className="mt-5 h-11 w-full rounded-full bg-coral px-4 font-bold text-ink transition hover:bg-paper disabled:opacity-50"
                >
                  ▶ Lancer maintenant ou planifier
                </button>
              </>
            ) : (
              <p className="mt-4 text-sm text-paper-deep">
                Lancez un tirage pour choisir le prochain film.
              </p>
            )}
            <button
              type="button"
              onClick={handleDraw}
              disabled={entries.length === 0}
              className="mt-3 h-11 w-full rounded-full border-2 border-paper px-4 text-sm font-bold transition hover:bg-paper/10 disabled:cursor-not-allowed disabled:opacity-50"
            >
              🎲 {randomEntry ? 'Retirer au sort' : 'Tirer au sort'}
            </button>
          </div>

          <div className="rounded-2xl border-2 border-dashed border-brown p-5 sm:p-6">
            <h3 className="font-serif text-3xl leading-tight">
              Proposer un film
            </h3>
            <label htmlFor="watchlist-search" className="sr-only">
              Chercher un film sur TMDB
            </label>
            <input
              id="watchlist-search"
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Chercher sur TMDB"
              className="mt-3 h-11 w-full rounded-full border-2 border-brown bg-canvas px-4 text-sm focus:outline-none focus:ring-2 focus:ring-coral"
            />
            {searching && (
              <p className="mt-2 text-xs text-muted">Recherche...</p>
            )}
            {results.length > 0 && (
              <div className="mt-3 max-h-72 space-y-2 overflow-y-auto">
                {results.map((movie) => {
                  const alreadyAdded = entries.some(
                    (entry) => entry.movie.tmdbId === movie.tmdbId
                  );
                  return (
                    <div
                      key={movie.tmdbId}
                      className="flex items-center gap-3 rounded-xl bg-paper-deep p-2"
                    >
                      {movie.posterPath ? (
                        <img
                          src={movie.posterPath}
                          alt=""
                          className="h-14 w-10 shrink-0 rounded object-cover"
                        />
                      ) : (
                        <span className="flex h-14 w-10 shrink-0 items-center justify-center rounded bg-wine text-paper">
                          ?
                        </span>
                      )}
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-serif text-xl leading-tight">
                          {movie.title}
                        </p>
                        <p className="text-xs text-muted">
                          {movie.releaseDate?.slice(0, 4) || 'Année inconnue'}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleAddMovie(movie)}
                        disabled={alreadyAdded || savingMovieId === movie.tmdbId}
                        className="rounded-full bg-red px-3 py-2 text-xs font-bold text-paper transition hover:bg-wine disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        {alreadyAdded
                          ? 'Ajouté'
                          : savingMovieId === movie.tmdbId
                            ? '...'
                            : '+ Ajouter'}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </aside>
      </div>

      {selectedEntry && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-ink-soft/80 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) handleCloseDetails();
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="watchlist-movie-title"
            className="relative my-8 w-full max-w-2xl rounded-2xl bg-paper p-5 text-ink shadow-xl sm:p-8"
          >
            <button
              type="button"
              onClick={handleCloseDetails}
              aria-label="Fermer les détails"
              className="absolute right-4 top-4 rounded-full p-2 text-brown transition hover:bg-coral"
            >
              ✕
            </button>
            <div className="flex items-start gap-4 pr-8 sm:gap-6">
              {selectedEntry.movie.posterPath && (
                <img
                  src={selectedEntry.movie.posterPath}
                  alt=""
                  className="w-20 shrink-0 rounded-lg object-cover sm:w-32"
                />
              )}
              <div className="min-w-0">
                <h3
                  id="watchlist-movie-title"
                  className="font-serif text-4xl leading-tight sm:text-5xl"
                >
                  {selectedEntry.movie.title}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {selectedEntry.movie.releaseDate?.slice(0, 4) ||
                    'Année inconnue'}
                  {' · proposé par '}
                  {selectedEntry.proposedBy.name}
                </p>
                {details?.genres && details.genres.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2">
                    <span className="w-full text-xs font-bold uppercase tracking-wider text-muted">
                      Genres
                    </span>
                    {details.genres.map((genre) => (
                      <span
                        key={genre}
                        className="rounded-full bg-paper-deep px-3 py-1 text-xs font-bold"
                      >
                        {genre}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
                  Synopsis
                </h4>
                <p className="mt-1 text-sm leading-relaxed">
                  {selectedEntry.movie.overview ||
                    'Aucun synopsis disponible.'}
                </p>
              </div>
              {detailsError && (
                <p role="alert" className="text-sm text-red">
                  {detailsError}
                </p>
              )}
              {loadingDetails ? (
                <p className="text-sm text-muted">Chargement des informations TMDB...</p>
              ) : (
                <>
                  {details?.certification && (
                    <p className="text-sm">
                      <span className="font-bold">Classification :</span>{' '}
                      {details.certification}
                      {details.certificationCountry
                        ? ` (${details.certificationCountry})`
                        : ''}
                    </p>
                  )}
                  {details && !details.certification && (
                    <p className="text-sm text-muted">
                      Aucune classification d’âge renseignée par TMDB.
                    </p>
                  )}
                  {details?.keywords && details.keywords.length > 0 && (
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider text-muted">
                        Mots-clés TMDB (indicatifs)
                      </h4>
                      <div className="mt-2 flex flex-wrap gap-2">
                        {details.keywords.map((keyword) => (
                          <span
                            key={keyword}
                            className="rounded-full border border-brown/30 px-3 py-1 text-xs text-brown"
                          >
                            {keyword}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                  {!details?.certification &&
                    !details?.genres.length &&
                    !details?.keywords.length && (
                      <p className="text-xs text-muted">
                        TMDB ne fournit pas d’informations complémentaires pour
                        ce film.
                      </p>
                    )}
                </>
              )}
            </div>
            <div className="mt-6 flex flex-wrap justify-end gap-3">
              <button
                type="button"
                onClick={() => void handleVote(selectedEntry)}
                disabled={busyEntryId === selectedEntry.id}
                className="h-11 rounded-full border-2 border-brown px-5 text-sm font-bold text-brown transition hover:bg-coral disabled:opacity-50"
              >
                {selectedEntry.votes.some(
                  (vote) => vote.userId === currentUser.id
                )
                  ? '✓ Voté'
                  : '🙋 Moi aussi'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setSessionChoiceEntry(selectedEntry);
                  handleCloseDetails();
                }}
                className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft"
              >
                ▶ Lancer ou planifier
              </button>
              <button
                type="button"
                onClick={() => void handleRemove(selectedEntry)}
                disabled={busyEntryId === selectedEntry.id}
                className="h-11 rounded-full border-2 border-red px-5 text-sm font-bold text-red transition hover:bg-red hover:text-paper disabled:opacity-50"
              >
                Retirer de la liste
              </button>
            </div>
          </section>
        </div>
      )}

      {sessionChoiceEntry && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center bg-ink-soft/60 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setSessionChoiceEntry(null);
            }
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="watchlist-session-choice-title"
            className="relative w-full max-w-sm rounded-2xl bg-paper p-6 text-ink shadow-xl"
          >
            <button
              type="button"
              onClick={() => setSessionChoiceEntry(null)}
              aria-label="Fermer"
              className="absolute right-4 top-4 rounded-full p-2 text-brown transition hover:bg-coral"
            >
              ✕
            </button>
            <p className="text-xs font-bold uppercase tracking-wider text-muted">
              Prochain film
            </p>
            <h3
              id="watchlist-session-choice-title"
              className="mt-2 pr-8 font-serif text-3xl leading-tight"
            >
              {sessionChoiceEntry.movie.title}
            </h3>
            <div className="mt-5 grid gap-3">
              <button
                type="button"
                onClick={() => {
                  const movie = sessionChoiceEntry.movie;
                  setSessionChoiceEntry(null);
                  onLaunchNow(movie);
                }}
                className="h-12 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft"
              >
                ▶ Lancer la séance maintenant
              </button>
              <button
                type="button"
                onClick={() => {
                  const movie = sessionChoiceEntry.movie;
                  setSessionChoiceEntry(null);
                  onSchedule(movie);
                }}
                className="h-12 rounded-full bg-coral px-5 text-sm font-bold text-ink transition hover:bg-paper-deep"
              >
                📅 Prévoir une séance
              </button>
            </div>
          </section>
        </div>
      )}
    </section>
  );
}

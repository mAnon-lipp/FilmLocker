import { useState } from 'react';
import type { SessionWithDetails } from '@/types/locker';
import { getAverageRating } from '@/lib/locker';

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

type SortBy = 'RECENT' | 'OLDEST' | 'RATING' | 'TITLE';

export default function ArchivePanel({
  sessions,
  onOpen,
}: {
  sessions: SessionWithDetails[];
  onOpen: (session: SessionWithDetails) => void;
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortBy>('RECENT');

  const filteredSessions = sessions
    .filter((session) =>
      session.movie.title
        .toLowerCase()
        .includes(searchQuery.trim().toLowerCase())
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
        const averageA = getAverageRating(a.reviews);
        const averageB = getAverageRating(b.reviews);
        return Number(averageB ?? -1) - Number(averageA ?? -1);
      }
      return a.movie.title.localeCompare(b.movie.title, 'fr');
    });

  return (
    <section>
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 className="font-serif text-5xl leading-none sm:text-6xl">
            Le Casier
          </h2>
          <p className="mt-2 text-sm text-muted">
            Tous nos films déjà vus et notés, classés par dossier.
          </p>
        </div>

        {sessions.length > 0 && (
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
              onChange={(e) => setSortBy(e.target.value as SortBy)}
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

      {sessions.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-brown/40 py-20 text-center">
          <p className="text-lg text-muted">
            Aucun dossier archivé dans le casier pour l&apos;instant.
          </p>
          <p className="mt-1 text-sm text-muted">
            Termine une séance en cours et clique sur &quot;Ranger dans le
            casier&quot; pour la voir apparaître ici.
          </p>
        </div>
      ) : filteredSessions.length === 0 ? (
        <div className="rounded-2xl border border-brown/30 py-16 text-center">
          <p className="text-muted">
            Aucun dossier ne correspond à &quot;{searchQuery}&quot;.
          </p>
        </div>
      ) : (
        <div className="-mx-4 pt-5 sm:-mx-6 lg:-mx-8 xl:-mx-12">
          {filteredSessions.map((session, index) => {
            const average = getAverageRating(session.reviews);
            const colorClass =
              ARCHIVE_FOLDER_COLORS[index % ARCHIVE_FOLDER_COLORS.length];
            const tabPosition =
              ARCHIVE_TAB_POSITIONS[index % ARCHIVE_TAB_POSITIONS.length];
            const watchedDate = new Date(session.watchedDate).toLocaleDateString(
              'fr-FR',
              { day: 'numeric', month: 'short' }
            );
            const roundedRating = Math.round(Number(average) || 0);

            return (
              <button
                type="button"
                key={session.id}
                onClick={() => onOpen(session)}
                className="group relative -mt-10 block h-auto min-h-36 w-full cursor-pointer p-0 text-left transition-transform duration-500 ease-in-out hover:-translate-y-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brown first:mt-0 sm:-mt-14 sm:h-36 sm:hover:-translate-y-8"
              >
                <div
                  className={`absolute -top-7 h-7 w-28 rounded-t-xl border-x border-t ${colorClass} ${tabPosition}`}
                />
                <div
                  className={`flex min-h-36 items-start px-5 py-4 sm:h-full sm:items-center sm:px-6 sm:py-5 ${colorClass}`}
                >
                  <div className="flex min-w-0 flex-1 flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <div className="flex min-w-0 flex-col gap-1 sm:flex-row sm:items-baseline sm:gap-4">
                      <h3 className="line-clamp-2 break-words font-serif text-2xl leading-tight sm:truncate sm:text-4xl sm:leading-none">
                        {session.movie.title}
                      </h3>
                      <p className="shrink-0 text-xs opacity-80 sm:text-sm">
                        Clôturée le {watchedDate}
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3 text-xs font-bold sm:text-sm">
                      <span
                        aria-label={`Note du groupe ${average || 'non notée'} sur 5`}
                      >
                        {'★'.repeat(roundedRating)}
                        {'☆'.repeat(5 - roundedRating)}
                      </span>
                      <span>{average ? `${average} / 5` : 'Non noté'}</span>
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}

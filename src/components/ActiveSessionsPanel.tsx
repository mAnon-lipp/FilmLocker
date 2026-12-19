import type { UserProfile, SessionWithDetails } from '@/types/locker';

const FOLDER_COLORS = [
  'bg-brown text-paper border-brown',
  'bg-coral text-ink border-coral',
  'bg-wine text-paper border-wine',
  'bg-red text-paper border-red',
  'bg-blue text-ink border-blue',
];

export default function ActiveSessionsPanel({
  sessions,
  currentUser,
  userCount,
  onOpen,
  onCreate,
}: {
  sessions: SessionWithDetails[];
  currentUser: UserProfile;
  userCount: number;
  onOpen: (session: SessionWithDetails) => void;
  onCreate: () => void;
}) {
  return (
    <section>
      <div className="mb-6">
        <h2 className="font-serif text-5xl leading-none sm:text-6xl">
          Séances en cours
        </h2>
        <p className="mt-2 text-sm text-muted">
          Clique sur une séance pour déposer ta note et ton avis, puis range-la
          dans le casier quand tout le monde a voté.
        </p>
      </div>

      {sessions.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-brown/40 py-20 text-center">
          <p className="mb-4 text-lg text-muted">
            Aucune séance en cours pour le moment.
          </p>
          <button
            onClick={onCreate}
            className="rounded-full bg-brown px-5 py-3 font-bold text-paper transition hover:bg-ink-soft"
          >
            Lancer une séance maintenant
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-x-6 gap-y-10 lg:grid-cols-3">
          {sessions.map((session, sessionIndex) => {
            const folderColor =
              FOLDER_COLORS[sessionIndex % FOLDER_COLORS.length];
            const hasVoted = session.reviews.some(
              (review) => review.userId === currentUser.id
            );

            return (
              <button
                type="button"
                key={session.id}
                onClick={() => onOpen(session)}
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
                    {session.reviews.length} / {userCount} ont noté
                  </span>
                  <div className="mt-auto flex w-full items-center justify-between gap-2 pt-2">
                    <span className="text-xs font-semibold">
                      {hasVoted ? 'Avis déposé ✓' : 'À noter'}
                    </span>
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
    </section>
  );
}

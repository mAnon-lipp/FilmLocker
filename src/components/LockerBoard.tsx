'use client';

import { useState } from 'react';
import { getGoogleCalendarUrl, getReminderWindowSession } from '@/lib/calendar';
import type { UserProfile, SessionWithDetails } from '@/types/locker';
import ActiveSessionsPanel from './ActiveSessionsPanel';
import ArchivePanel from './ArchivePanel';
import CalendarPanel from './CalendarPanel';
import EditProfileModal from './EditProfileModal';
import NewSessionModal from './NewSessionModal';
import SessionDetailsModal from './SessionDetailsModal';
import WatchlistPanel from './WatchlistPanel';
import type {
  TmdbMovieSelection,
  WatchlistEntryWithDetails,
} from '@/types/locker';

export default function LockerBoard({
  currentUser,
  users,
  sessions,
  watchlist,
  onSwitchUser,
  onUpdateUser,
}: {
  currentUser: UserProfile;
  users: UserProfile[];
  sessions: SessionWithDetails[];
  watchlist: WatchlistEntryWithDetails[];
  onSwitchUser: () => void;
  onUpdateUser: (user: UserProfile) => void;
}) {
  const [activeTab, setActiveTab] = useState<
    'ACTIVE' | 'ARCHIVED' | 'WATCHLIST' | 'CALENDAR'
  >('ACTIVE');
  const [isNewModalOpen, setIsNewModalOpen] = useState(false);
  const [newSessionStatus, setNewSessionStatus] = useState<
    'ACTIVE' | 'UPCOMING'
  >('ACTIVE');
  const [newSessionMovie, setNewSessionMovie] =
    useState<TmdbMovieSelection | null>(null);
  const [now] = useState(() => new Date());
  const [isEditProfileOpen, setIsEditProfileOpen] = useState(false);
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);

  const activeSessions = sessions.filter(
    (session) => session.status === 'ACTIVE'
  );
  const archivedSessions = sessions.filter(
    (session) => session.status === 'ARCHIVED'
  );
  const upcomingSessions = sessions.filter(
    (session) => session.status === 'UPCOMING'
  );
  const reminderSession = getReminderWindowSession(upcomingSessions, now);
  const activeSession =
    sessions.find((session) => session.id === activeSessionId) ?? null;

  return (
    <div className="min-h-screen bg-paper text-ink">
      <header className="relative z-30 border-b border-brown/15 bg-paper">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4">
          <div className="flex flex-wrap items-center gap-4">
            <h1 className="font-serif text-3xl leading-none">FilmLocker</h1>

            <nav
              aria-label="Navigation principale"
              className="flex flex-wrap items-center gap-2"
            >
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
              <button
                onClick={() => setActiveTab('WATCHLIST')}
                className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'WATCHLIST'
                    ? 'bg-coral text-ink'
                    : 'text-muted hover:bg-canvas'
                }`}
              >
                À voir ensemble
              </button>
              <button
                onClick={() => setActiveTab('CALENDAR')}
                className={`rounded-full px-4 py-2.5 text-sm font-medium transition ${
                  activeTab === 'CALENDAR'
                    ? 'bg-coral text-ink'
                    : 'text-muted hover:bg-canvas'
                }`}
              >
                Calendrier
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={() => {
                setNewSessionStatus(
                  activeTab === 'CALENDAR' ? 'UPCOMING' : 'ACTIVE'
                );
                setNewSessionMovie(null);
                setIsNewModalOpen(true);
              }}
              className="h-11 rounded-full bg-brown px-5 text-sm font-bold text-paper transition hover:bg-ink-soft"
            >
              {activeTab === 'CALENDAR'
                ? '+ Planifier une séance'
                : '+ Lancer une séance'}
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
                  className="h-7 w-7 rounded-full object-cover"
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

      <main className="w-full px-4 pt-8 sm:px-6 sm:pt-10 lg:px-8 xl:px-12">
        {activeTab === 'ACTIVE' && reminderSession && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl bg-red p-4 text-paper sm:px-5">
            <span aria-hidden="true" className="text-2xl">
              📅
            </span>
            <p className="min-w-0 flex-1 text-sm">
              <strong>
                Prochaine séance{' '}
                {new Date(reminderSession.watchedDate).toLocaleDateString(
                  'fr-FR',
                  { weekday: 'long', day: 'numeric', month: 'short' }
                )}
              </strong>
              {' · '}
              {reminderSession.movie.title} à{' '}
              {new Date(reminderSession.watchedDate).toLocaleTimeString(
                'fr-FR',
                { hour: '2-digit', minute: '2-digit' }
              )}
            </p>
            <a
              href={getGoogleCalendarUrl(reminderSession)}
              target="_blank"
              rel="noreferrer"
              className="rounded-full bg-paper px-4 py-2.5 text-xs font-bold text-red transition hover:bg-canvas"
            >
              Ajouter à mon agenda
            </a>
            <button
              type="button"
              onClick={() => setActiveTab('CALENDAR')}
              className="px-1 py-2 text-xs font-bold underline"
            >
              Voir le calendrier
            </button>
          </div>
        )}
        {activeTab === 'ACTIVE' ? (
          <ActiveSessionsPanel
            sessions={activeSessions}
            currentUser={currentUser}
            userCount={users.length}
            onOpen={(session) => setActiveSessionId(session.id)}
            onCreate={() => {
              setNewSessionStatus('ACTIVE');
              setNewSessionMovie(null);
              setIsNewModalOpen(true);
            }}
          />
        ) : activeTab === 'ARCHIVED' ? (
          <ArchivePanel
            sessions={archivedSessions}
            onOpen={(session) => setActiveSessionId(session.id)}
          />
        ) : activeTab === 'WATCHLIST' ? (
          <WatchlistPanel
            entries={watchlist}
            currentUser={currentUser}
            onLaunchNow={(movie) => {
              setNewSessionStatus('ACTIVE');
              setNewSessionMovie(movie);
              setActiveTab('ACTIVE');
              setIsNewModalOpen(true);
            }}
            onSchedule={(movie) => {
              setNewSessionStatus('UPCOMING');
              setNewSessionMovie(movie);
              setActiveTab('CALENDAR');
              setIsNewModalOpen(true);
            }}
          />
        ) : (
          <CalendarPanel
            sessions={sessions}
            onSchedule={() => {
              setNewSessionStatus('UPCOMING');
              setNewSessionMovie(null);
              setIsNewModalOpen(true);
            }}
          />
        )}
      </main>

      {isNewModalOpen && (
        <NewSessionModal
          onClose={() => {
            setIsNewModalOpen(false);
            setNewSessionMovie(null);
          }}
          initialStatus={newSessionStatus}
          initialMovie={newSessionMovie}
        />
      )}

      {isEditProfileOpen && (
        <EditProfileModal
          user={currentUser}
          onClose={() => setIsEditProfileOpen(false)}
          onUpdated={onUpdateUser}
        />
      )}

      {activeSession && (
        <SessionDetailsModal
          session={activeSession}
          currentUser={currentUser}
          userCount={users.length}
          onClose={() => setActiveSessionId(null)}
          onArchived={() => {
            setActiveSessionId(null);
            setActiveTab('ARCHIVED');
          }}
          onDeleted={() => setActiveSessionId(null)}
        />
      )}
    </div>
  );
}

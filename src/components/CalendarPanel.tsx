'use client';

import { useMemo, useState } from 'react';
import {
  deleteScheduledSession,
  startScheduledSession,
  updateSessionReminder,
} from '@/app/actions/sessions';
import { getGoogleCalendarUrl } from '@/lib/calendar';
import type { SessionWithDetails } from '@/types/locker';
import EditScheduledSessionModal from './EditScheduledSessionModal';

const WEEKDAYS = ['LUN', 'MAR', 'MER', 'JEU', 'VEN', 'SAM', 'DIM'];
const SESSION_COLORS = [
  'bg-red text-paper',
  'bg-coral text-ink',
  'bg-brown text-paper',
  'bg-wine text-paper',
  'bg-ink text-paper',
];

function getDateKey(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getCalendarEventDate(session: SessionWithDetails) {
  const date = new Date(session.watchedDate);
  if (
    session.status === 'ARCHIVED' &&
    date.getUTCHours() === 0 &&
    date.getUTCMinutes() === 0
  ) {
    date.setHours(20, 0, 0, 0);
  }
  return date;
}

export default function CalendarPanel({
  sessions,
  onSchedule,
}: {
  sessions: SessionWithDetails[];
  onSchedule: () => void;
}) {
  const [visibleMonth, setVisibleMonth] = useState(
    () => new Date(new Date().getFullYear(), new Date().getMonth(), 1)
  );
  const [now] = useState(() => new Date());
  const [selectedSession, setSelectedSession] =
    useState<SessionWithDetails | null>(null);
  const [editingSession, setEditingSession] =
    useState<SessionWithDetails | null>(null);
  const [openAgendaId, setOpenAgendaId] = useState<string | null>(null);
  const [updatingReminderId, setUpdatingReminderId] = useState<string | null>(
    null
  );
  const [startingSessionId, setStartingSessionId] = useState<string | null>(
    null
  );
  const [deletingSessionId, setDeletingSessionId] = useState<string | null>(
    null
  );
  const [error, setError] = useState<string | null>(null);

  const sessionsByDate = useMemo(() => {
    const grouped = new Map<string, SessionWithDetails[]>();
    for (const session of sessions) {
      const key = getDateKey(getCalendarEventDate(session));
      grouped.set(key, [...(grouped.get(key) ?? []), session]);
    }
    return grouped;
  }, [sessions]);

  const calendarDays = useMemo(() => {
    const firstOfMonth = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth(),
      1
    );
    const mondayOffset = (firstOfMonth.getDay() + 6) % 7;
    const dayCount = new Date(
      visibleMonth.getFullYear(),
      visibleMonth.getMonth() + 1,
      0
    ).getDate();
    const cellCount = Math.ceil((mondayOffset + dayCount) / 7) * 7;

    return Array.from({ length: cellCount }, (_, index) => {
      const date = new Date(
        visibleMonth.getFullYear(),
        visibleMonth.getMonth(),
        index - mondayOffset + 1
      );
      return {
        date,
        isCurrentMonth: date.getMonth() === visibleMonth.getMonth(),
        sessions: sessionsByDate.get(getDateKey(date)) ?? [],
      };
    });
  }, [sessionsByDate, visibleMonth]);

  const sortedSessions = sessions
    .filter((session) => session.status === 'UPCOMING')
    .sort(
      (a, b) =>
        new Date(a.watchedDate).getTime() -
        new Date(b.watchedDate).getTime()
    );

  const changeMonth = (amount: number) => {
    setVisibleMonth(
      (month) => new Date(month.getFullYear(), month.getMonth() + amount, 1)
    );
  };

  const handleReminderChange = async (
    sessionId: string,
    value: string
  ) => {
    setUpdatingReminderId(sessionId);
    setError(null);
    try {
      await updateSessionReminder(
        sessionId,
        value === 'none' ? null : Number(value)
      );
    } catch (updateError) {
      setError(
        updateError instanceof Error
          ? updateError.message
          : 'Impossible de modifier le rappel.'
      );
    } finally {
      setUpdatingReminderId(null);
    }
  };

  const handleStartSession = async (sessionId: string) => {
    setStartingSessionId(sessionId);
    setError(null);
    try {
      await startScheduledSession(sessionId);
    } catch (startError) {
      setError(
        startError instanceof Error
          ? startError.message
          : 'Impossible de démarrer la séance.'
      );
    } finally {
      setStartingSessionId(null);
    }
  };

  const handleDeleteSession = async (session: SessionWithDetails) => {
    const confirmed = window.confirm(
      `Supprimer la séance planifiée de "${session.movie.title}" ?`
    );
    if (!confirmed) return;

    setDeletingSessionId(session.id);
    setError(null);
    try {
      await deleteScheduledSession(session.id);
    } catch (deleteError) {
      setError(
        deleteError instanceof Error
          ? deleteError.message
          : 'Impossible de supprimer la séance.'
      );
    } finally {
      setDeletingSessionId(null);
    }
  };

  const selectedSessionDate = selectedSession
    ? getCalendarEventDate(selectedSession)
    : null;

  return (
    <section>
      <div className="mb-6">
        <h2 className="font-serif text-5xl leading-none sm:text-6xl">
          Calendrier
        </h2>
        <p className="mt-2 text-sm text-muted">
          L&apos;historique du club et les prochaines soirées prévues.
        </p>
      </div>

      <div className="grid gap-8 xl:grid-cols-[minmax(0,1fr)_21rem]">
        <div className="min-w-0">
          <div className="flex items-end justify-between">
            <h3 className="rounded-t-2xl bg-brown px-5 py-2 font-serif text-2xl text-paper sm:text-3xl">
              {visibleMonth.toLocaleDateString('fr-FR', {
                month: 'long',
                year: 'numeric',
              })}
            </h3>
            <div className="flex gap-2 pb-2">
              <button
                type="button"
                aria-label="Mois précédent"
                onClick={() => changeMonth(-1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brown text-lg font-bold text-brown transition hover:bg-coral"
              >
                ‹
              </button>
              <button
                type="button"
                aria-label="Mois suivant"
                onClick={() => changeMonth(1)}
                className="flex h-9 w-9 items-center justify-center rounded-full border-2 border-brown text-lg font-bold text-brown transition hover:bg-coral"
              >
                ›
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-b-2xl rounded-tr-2xl border border-paper-deep bg-canvas">
            <div className="grid grid-cols-7">
              {WEEKDAYS.map((day) => (
                <div
                  key={day}
                  className="flex h-9 items-center border-b-2 border-brown px-1 text-[9px] font-bold tracking-wider text-muted sm:px-2 sm:text-[10px]"
                >
                  {day}
                </div>
              ))}

              {calendarDays.map(({ date, isCurrentMonth, sessions: daySessions }) => {
                const isToday = getDateKey(date) === getDateKey(now);
                return (
                  <div
                    key={getDateKey(date)}
                    className="min-h-20 border-b border-r border-paper-deep p-1 sm:min-h-24 sm:p-2"
                  >
                    <span
                      className={`flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
                        isToday
                          ? 'bg-ink text-paper'
                          : isCurrentMonth
                            ? 'text-ink'
                            : 'text-muted/50'
                      }`}
                    >
                      {date.getDate()}
                    </span>
                    <div className="mt-1 space-y-1">
                      {daySessions.map((session) => {
                        const eventDate = getCalendarEventDate(session);
                        const eventColor =
                          session.status === 'ARCHIVED'
                            ? 'bg-paper-deep text-ink'
                            : session.status === 'ACTIVE'
                              ? 'bg-blue text-ink'
                              : 'bg-red text-paper';

                        return (
                          <button
                            type="button"
                            key={session.id}
                            onClick={() => setSelectedSession(session)}
                            aria-haspopup="dialog"
                            aria-label={`Détails de ${session.movie.title}, ${eventDate.toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}`}
                            title={`${eventDate.toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })} ${session.movie.title}`}
                            className={`block w-full truncate rounded px-1 py-1 text-left text-[9px] font-bold leading-tight transition hover:opacity-80 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-brown sm:text-[11px] ${eventColor}`}
                          >
                            <span className="hidden sm:inline">
                              {eventDate.toLocaleTimeString('fr-FR', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}{' '}
                            </span>
                            {session.movie.title}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted">
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-paper-deep" />
              Films vus
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-blue" />
              Séances en cours
            </span>
            <span className="flex items-center gap-2">
              <span className="h-3 w-3 rounded-sm bg-red" />
              Séances planifiées
            </span>
          </div>
        </div>

        <aside>
          <h3 className="mb-4 text-xs font-bold tracking-[0.16em] text-muted">
            PROCHAINES SOIRÉES
          </h3>
          {sortedSessions.length === 0 ? (
            <div className="rounded-2xl border-2 border-dashed border-brown/40 p-6 text-center">
              <p className="mb-4 text-sm text-muted">
                Aucune soirée n&apos;est planifiée pour le moment.
              </p>
              <button
                type="button"
                onClick={onSchedule}
                className="rounded-full bg-brown px-5 py-3 text-sm font-bold text-paper transition hover:bg-ink-soft"
              >
                + Planifier une séance
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              {sortedSessions.map((session, index) => {
                const date = new Date(session.watchedDate);
                const colorClass =
                  SESSION_COLORS[index % SESSION_COLORS.length];
                const isPast = date.getTime() <= now.getTime();
                const isAgendaOpen = openAgendaId === session.id;

                return (
                  <article
                    key={session.id}
                    className="relative mt-6"
                  >
                    <div
                      aria-hidden="true"
                      className={`absolute -top-6 left-0 h-6 w-20 rounded-t-xl ${colorClass.split(' ')[0]}`}
                    />
                    <div
                      className={`flex flex-col gap-3 rounded-b-2xl rounded-tr-2xl p-4 ${colorClass}`}
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-16 w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-paper text-brown">
                          <span className="text-[9px] font-bold tracking-widest">
                            {date
                              .toLocaleDateString('fr-FR', {
                                weekday: 'short',
                              })
                              .replace('.', '')
                              .toUpperCase()}
                          </span>
                          <span className="font-serif text-3xl leading-none">
                            {date.getDate()}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="truncate font-serif text-2xl leading-tight">
                            {session.movie.title}
                          </h4>
                          <p className="text-sm">
                            {date.toLocaleDateString('fr-FR', {
                              weekday: 'long',
                              day: 'numeric',
                              month: 'short',
                            })}{' '}
                            ·{' '}
                            {date.toLocaleTimeString('fr-FR', {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                          </p>
                          {isPast && (
                            <p className="mt-1 text-xs font-bold">
                              À démarrer
                            </p>
                          )}
                        </div>
                      </div>

                      <button
                        type="button"
                        aria-expanded={isAgendaOpen}
                        onClick={() =>
                          setOpenAgendaId(isAgendaOpen ? null : session.id)
                        }
                        className="h-10 rounded-full bg-paper px-4 text-sm font-bold text-brown transition hover:bg-canvas"
                      >
                        📅 Ajouter à mon agenda
                      </button>

                      {isAgendaOpen && (
                        <div className="space-y-2 rounded-xl bg-canvas p-3 text-ink shadow-lg">
                          <a
                            href={getGoogleCalendarUrl(session)}
                            target="_blank"
                            rel="noreferrer"
                            className="block rounded-lg px-3 py-2 text-sm font-bold hover:bg-paper"
                          >
                            Google Calendar ↗
                          </a>
                          <label className="flex items-center justify-between gap-3 border-t border-dashed border-paper-deep px-3 pt-3 text-xs font-medium">
                            <span>Rappel visuel dans l&apos;application</span>
                            <select
                              aria-label={`Rappel pour ${session.movie.title}`}
                              disabled={updatingReminderId === session.id}
                              value={
                                session.reminderMinutesBefore === null
                                  ? 'none'
                                  : String(session.reminderMinutesBefore)
                              }
                              onChange={(event) =>
                                handleReminderChange(
                                  session.id,
                                  event.target.value
                                )
                              }
                              className="rounded-md border border-paper-deep bg-white px-2 py-1 text-xs"
                            >
                              <option value="1440">La veille</option>
                              <option value="60">1 h avant</option>
                              <option value="none">Désactivé</option>
                            </select>
                          </label>
                          <p className="px-3 text-[11px] text-muted">
                            Google Calendar utilise ses propres paramètres de
                            rappel.
                          </p>
                        </div>
                      )}

                      {isPast && (
                        <button
                          type="button"
                          disabled={startingSessionId === session.id}
                          onClick={() => handleStartSession(session.id)}
                          className="rounded-full bg-ink px-4 py-2 text-sm font-bold text-paper transition hover:opacity-90 disabled:opacity-50"
                        >
                          {startingSessionId === session.id
                            ? 'Démarrage...'
                            : 'Démarrer la séance'}
                        </button>
                      )}

                      <div className="flex justify-between gap-3 border-t border-current/20 pt-2">
                        <button
                          type="button"
                          onClick={() => setEditingSession(session)}
                          className="px-1 py-1 text-sm font-bold underline"
                        >
                          Modifier
                        </button>
                        <button
                          type="button"
                          disabled={deletingSessionId === session.id}
                          onClick={() => handleDeleteSession(session)}
                          className="px-1 py-1 text-sm font-bold underline disabled:opacity-50"
                        >
                          {deletingSessionId === session.id
                            ? 'Suppression...'
                            : 'Supprimer'}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </aside>
      </div>

      {error && (
        <p role="alert" className="mt-4 text-sm font-medium text-red">
          {error}
        </p>
      )}

      {selectedSession && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink-soft/60 p-4"
          onClick={() => setSelectedSession(null)}
          onKeyDown={(event) => {
            if (event.key === 'Escape') setSelectedSession(null);
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="calendar-session-title"
            className="relative w-full max-w-sm rounded-2xl bg-paper p-6 text-ink shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setSelectedSession(null)}
              aria-label="Fermer les détails"
              className="absolute right-4 top-4 rounded-full px-2 py-1 text-xl text-brown transition hover:bg-coral"
            >
              ×
            </button>
            <p className="text-xs font-bold uppercase tracking-widest text-muted">
              {selectedSession.status === 'ARCHIVED'
                ? 'Film déjà vu'
                : selectedSession.status === 'ACTIVE'
                  ? 'Séance en cours'
                  : 'Séance planifiée'}
            </p>
            <h3
              id="calendar-session-title"
              className="mt-2 pr-8 font-serif text-3xl leading-tight"
            >
              {selectedSession.movie.title}
            </h3>
            <p className="mt-3 text-sm text-muted">
              {selectedSessionDate?.toLocaleDateString('fr-FR', {
                weekday: 'long',
                day: 'numeric',
                month: 'long',
                year: 'numeric',
              })}
            </p>
            <p className="mt-1 text-lg font-bold">
              {selectedSessionDate?.toLocaleTimeString('fr-FR', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </p>
            {selectedSession.status === 'UPCOMING' && (
              <a
                href={getGoogleCalendarUrl(selectedSession)}
                target="_blank"
                rel="noreferrer"
                className="mt-5 inline-flex rounded-full bg-brown px-4 py-2.5 text-sm font-bold text-paper transition hover:bg-ink-soft"
              >
                Ajouter à Google Calendar ↗
              </a>
            )}
          </div>
        </div>
      )}

      {editingSession && (
        <EditScheduledSessionModal
          session={editingSession}
          onClose={() => setEditingSession(null)}
        />
      )}
    </section>
  );
}

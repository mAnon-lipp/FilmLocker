import type { SessionWithDetails } from '@/types/locker';

const SESSION_DURATION_HOURS = 2;

function formatUtcDate(date: Date) {
  return date.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
}

export function getGoogleCalendarUrl(session: SessionWithDetails) {
  const start = new Date(session.watchedDate);
  const end = new Date(
    start.getTime() + SESSION_DURATION_HOURS * 60 * 60 * 1000
  );
  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: `Soirée FilmLocker : ${session.movie.title}`,
    dates: `${formatUtcDate(start)}/${formatUtcDate(end)}`,
    details: 'Soirée cinéma organisée avec FilmLocker.',
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function getReminderWindowSession(
  sessions: SessionWithDetails[],
  now = new Date()
) {
  return sessions
    .filter((session) => {
      if (
        session.status !== 'UPCOMING' ||
        session.reminderMinutesBefore === null
      ) {
        return false;
      }

      const minutesUntil =
        (new Date(session.watchedDate).getTime() - now.getTime()) / 60_000;
      return minutesUntil >= 0 && minutesUntil <= session.reminderMinutesBefore;
    })
    .sort(
      (a, b) =>
        new Date(a.watchedDate).getTime() - new Date(b.watchedDate).getTime()
    )[0];
}

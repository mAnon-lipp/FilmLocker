import { Suspense } from 'react';
import { connection } from 'next/server';
import { getUsers } from '@/app/actions/users';
import { getSessions } from '@/app/actions/sessions';
import { getWatchlist } from '@/app/actions/watchlist';
import FilmLockerApp from '@/components/FilmLockerApp';

async function DynamicLockerContent() {
  await connection();
  const [users, sessions, watchlist] = await Promise.all([
    getUsers(),
    getSessions(),
    getWatchlist(),
  ]);
  return (
    <FilmLockerApp users={users} sessions={sessions} watchlist={watchlist} />
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-stone-950" />}>
      <DynamicLockerContent />
    </Suspense>
  );
}
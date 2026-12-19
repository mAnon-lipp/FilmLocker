'use client';

import { useState, useEffect } from 'react';
import ProfileGate from './ProfileGate';
import LockerBoard from './LockerBoard';
import ClubLockScreen from './ClubLockScreen';
import type { UserProfile, SessionWithDetails } from '@/types/locker';
import type { WatchlistEntryWithDetails } from '@/types/locker';

export default function FilmLockerApp({
  users,
  sessions,
  watchlist,
}: {
  users: UserProfile[];
  sessions: SessionWithDetails[];
  watchlist: WatchlistEntryWithDetails[];
}) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unlocked = localStorage.getItem('filmlocker_unlocked') === 'true';
    setIsUnlocked(unlocked);
    localStorage.removeItem('filmlocker_user_id');
    setReady(true);
  }, [users]);

  const handleUnlock = () => {
    localStorage.setItem('filmlocker_unlocked', 'true');
    setIsUnlocked(true);
  };

  const handleSelectUser = (user: UserProfile) => {
    setCurrentUser(user);
  };

  const handleSwitchUser = () => {
    localStorage.removeItem('filmlocker_user_id');
    setCurrentUser(null);
  };

  if (!ready) return <div className="min-h-screen bg-paper" />;

  if (!isUnlocked) {
    return <ClubLockScreen onUnlock={handleUnlock} />;
  }

  if (!currentUser) {
    return <ProfileGate users={users} onSelectUser={handleSelectUser} />;
  }

  return (
    <LockerBoard
      currentUser={currentUser}
      users={users}
      sessions={sessions}
      watchlist={watchlist}
      onSwitchUser={handleSwitchUser}
      onUpdateUser={setCurrentUser}
    />
  );
}
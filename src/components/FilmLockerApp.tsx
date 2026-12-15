'use client';

import { useState, useEffect } from 'react';
import ProfileGate, { UserProfile } from './ProfileGate';
import LockerBoard, { SessionWithDetails } from './LockerBoard';
import ClubLockScreen from './ClubLockScreen';

export default function FilmLockerApp({
  users,
  sessions,
}: {
  users: UserProfile[];
  sessions: SessionWithDetails[];
}) {
  const [isUnlocked, setIsUnlocked] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const unlocked = localStorage.getItem('filmlocker_unlocked') === 'true';
    setIsUnlocked(unlocked);

    if (unlocked) {
      const savedId = localStorage.getItem('filmlocker_user_id');
      if (savedId) {
        const found = users.find((u) => u.id === savedId);
        if (found) setCurrentUser(found);
      }
    }
    setReady(true);
  }, [users]);

  const handleUnlock = () => {
    localStorage.setItem('filmlocker_unlocked', 'true');
    setIsUnlocked(true);
  };

  const handleSelectUser = (user: UserProfile) => {
    localStorage.setItem('filmlocker_user_id', user.id);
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
      onSwitchUser={handleSwitchUser}
      onUpdateUser={setCurrentUser}
    />
  );
}
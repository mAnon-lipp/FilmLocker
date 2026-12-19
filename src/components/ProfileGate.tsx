'use client';

import { useState } from 'react';
import CreateProfileForm from './CreateProfileForm';
import ProfilePicker from './ProfilePicker';
import type { UserProfile } from '@/types/locker';

export default function ProfileGate({
  users,
  onSelectUser,
}: {
  users: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
}) {
  const [isCreating, setIsCreating] = useState(users.length === 0);

  return (
    <div className="min-h-screen bg-paper px-6 py-12 text-ink sm:py-16">
      <div className="mx-auto w-full max-w-6xl text-center">
        <h1 className="font-serif text-6xl leading-none sm:text-7xl">
          {isCreating ? 'Rejoindre le ciné-club' : 'Qui regarde ?'}
        </h1>
        <p className="mb-10 mt-2 text-muted">
          {isCreating
            ? 'Crée ta fiche membre pour rejoindre le casier'
            : 'Choisissez votre fiche de membre.'}
        </p>

        {isCreating ? (
          <CreateProfileForm
            canCancel={users.length > 0}
            onCancel={() => setIsCreating(false)}
            onCreated={onSelectUser}
          />
        ) : (
          <ProfilePicker
            users={users}
            onSelect={onSelectUser}
            onCreate={() => setIsCreating(true)}
          />
        )}
      </div>
    </div>
  );
}

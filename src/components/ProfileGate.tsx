'use client';

import { useState } from 'react';
import { createUser } from '@/app/actions/users';

export type UserProfile = {
  id: string;
  name: string;
  bio: string | null;
  avatarUrl: string | null;
};

const PROFILE_FOLDER_COLORS = [
  { folder: 'bg-brown text-paper', avatar: 'bg-paper text-brown' },
  { folder: 'bg-coral text-ink', avatar: 'bg-ink text-coral' },
  { folder: 'bg-wine text-paper', avatar: 'bg-paper text-wine' },
  { folder: 'bg-red text-paper', avatar: 'bg-ink text-coral' },
  { folder: 'bg-blue text-ink', avatar: 'bg-ink text-blue' },
];

export default function ProfileGate({
  users,
  onSelectUser,
}: {
  users: UserProfile[];
  onSelectUser: (user: UserProfile) => void;
}) {
  const [isCreating, setIsCreating] = useState(users.length === 0);
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);

    try {
      let avatarUrl: string | undefined = undefined;

      if (file) {
        const formData = new FormData();
        formData.append('file', file);
        formData.append(
          'upload_preset',
          process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!
        );

        const res = await fetch(
          `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`,
          { method: 'POST', body: formData }
        );
        const data = await res.json();
        avatarUrl = data.secure_url;
      }

      const newUser = await createUser({ name, bio, avatarUrl });
      onSelectUser(newUser);
    } catch (err) {
      console.error('Erreur création profil :', err);
      alert('Erreur lors de la création du profil.');
    } finally {
      setLoading(false);
    }
  };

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

        {!isCreating ? (
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-10">
            {users.map((u, index) => {
              const colors =
                PROFILE_FOLDER_COLORS[index % PROFILE_FOLDER_COLORS.length];

              return (
                <button
                  key={u.id}
                  onClick={() => onSelectUser(u)}
                  className={`group relative mt-7 flex h-auto min-h-64 w-52 flex-col items-center gap-2 rounded-r-2xl rounded-bl-2xl rounded-tl-none px-4 pb-5 pt-6 text-center transition hover:-translate-y-1 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brown ${colors.folder}`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -top-7 left-0 h-7 w-20 rounded-t-xl ${colors.folder}`}
                  />
                  {u.avatarUrl ? (
                    <img
                      src={u.avatarUrl}
                      alt=""
                      className="h-20 w-20 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <span
                      className={`flex h-20 w-20 shrink-0 items-center justify-center rounded-full font-serif text-3xl ${colors.avatar}`}
                    >
                      {u.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="w-full break-words font-serif text-3xl leading-tight">
                    {u.name}
                  </span>
                  {u.bio && (
                    <span className="w-full whitespace-normal break-words text-xs leading-normal">
                      {u.bio}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              onClick={() => setIsCreating(true)}
              className="mt-7 flex h-64 w-52 flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-brown text-brown transition hover:bg-canvas focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-brown"
            >
              <span className="font-serif text-6xl leading-none">+</span>
              <span className="text-sm font-bold">Créer ma fiche</span>
            </button>
          </div>
        ) : (
          <form
            onSubmit={handleCreate}
            className="mx-auto max-w-xl rounded-r-2xl rounded-bl-2xl bg-paper-deep p-6 text-left shadow-sm sm:p-9"
          >
            <div>
              <label className="mb-1 block text-sm font-bold">
                Prénom / Pseudo *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Manon"
                className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold">
                Petite bio (optionnel)
              </label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Ex: Juge impitoyable des fins bâclées"
                className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-ink focus:outline-none focus:ring-2 focus:ring-coral"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-bold">
                Photo de profil (optionnel)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="w-full text-sm text-muted file:mr-3 file:rounded-full file:border-0 file:bg-brown file:px-4 file:py-2 file:font-semibold file:text-paper"
              />
            </div>

            <div className="mt-7 flex justify-end gap-3">
              {users.length > 0 && (
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="h-11 px-5 font-bold text-brown"
                >
                  Annuler
                </button>
              )}
              <button
                type="submit"
                disabled={loading}
                className="h-11 rounded-full bg-brown px-6 font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? 'Création...' : 'Créer ma fiche'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
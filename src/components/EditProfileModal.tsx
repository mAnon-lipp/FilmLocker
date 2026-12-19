'use client';

import { useState } from 'react';
import ModalFrame from './ModalFrame';
import { updateUser } from '@/app/actions/users';
import { uploadAvatar } from '@/lib/uploadAvatar';
import type { UserProfile } from '@/types/locker';

export default function EditProfileModal({
  user,
  onClose,
  onUpdated,
}: {
  user: UserProfile;
  onClose: () => void;
  onUpdated: (updated: UserProfile) => void;
}) {
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio || '');
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);

    try {
      const avatarUrl = file ? await uploadAvatar(file) : undefined;

      const updated = await updateUser(user.id, { name, bio, avatarUrl });
      onUpdated(updated);
      onClose();
    } catch (err) {
      console.error('Erreur mise à jour profil :', err);
      alert('Erreur lors de la mise à jour du profil.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <ModalFrame accentClassName="bg-wine">
      <div className="mb-5">
        <button
          onClick={onClose}
          aria-label="Fermer"
          className="absolute right-6 top-6 text-xl text-brown transition hover:text-red"
        >
          ✕
        </button>
        <h2 className="font-serif text-4xl leading-tight sm:text-5xl">
          Modifier mon profil
        </h2>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="flex items-center gap-4">
          {file ? (
            <img
              src={URL.createObjectURL(file)}
              alt="Aperçu"
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={user.name}
              className="h-24 w-24 rounded-full object-cover"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-coral font-serif text-3xl">
              {name.slice(0, 2).toUpperCase() || '?'}
            </div>
          )}

          <div>
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="sr-only"
              id="profile-avatar"
            />
            <label
              htmlFor="profile-avatar"
              className="inline-flex h-11 cursor-pointer items-center rounded-full border-2 border-brown px-4 text-sm font-bold text-brown transition hover:bg-coral"
            >
              Changer la photo
            </label>
          </div>
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold">Pseudo</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="h-12 w-full rounded-xl border-2 border-brown bg-canvas px-4 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          />
        </div>

        <div className="mt-4">
          <label className="mb-1 block text-xs font-bold">Bio</label>
          <textarea
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Ex: Juge impitoyable des fins bâclées"
            rows={3}
            className="w-full resize-y rounded-xl border-2 border-brown bg-canvas px-4 py-3 text-base text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          />
        </div>

        <div className="mt-7 flex justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 px-5 font-bold text-brown"
          >
            Annuler
          </button>
          <button
            type="submit"
            disabled={saving}
            className="h-12 rounded-full bg-brown px-6 font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? 'Enregistrement...' : 'Enregistrer'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
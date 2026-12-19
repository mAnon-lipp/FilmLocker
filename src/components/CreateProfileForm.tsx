import { useState } from 'react';
import { createUser } from '@/app/actions/users';
import { uploadAvatar } from '@/lib/uploadAvatar';
import type { UserProfile } from '@/types/locker';

export default function CreateProfileForm({
  canCancel,
  onCancel,
  onCreated,
}: {
  canCancel: boolean;
  onCancel: () => void;
  onCreated: (user: UserProfile) => void;
}) {
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);

    try {
      const avatarUrl = file ? await uploadAvatar(file) : undefined;
      const newUser = await createUser({ name, bio, avatarUrl });
      onCreated(newUser);
    } catch (err) {
      console.error('Erreur création profil :', err);
      alert('Erreur lors de la création du profil.');
    } finally {
      setLoading(false);
    }
  };

  return (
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
        {canCancel && (
          <button
            type="button"
            onClick={onCancel}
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
  );
}

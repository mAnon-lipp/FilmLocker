'use client';

import { useState } from 'react';
import { verifyClubCode } from '@/app/actions/auth';

export default function ClubLockScreen({
  onUnlock,
}: {
  onUnlock: () => void;
}) {
  const [code, setCode] = useState('');
  const [error, setError] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setError(false);

    const isValid = await verifyClubCode(code);
    setChecking(false);

    if (isValid) {
      onUnlock();
    } else {
      setError(true);
      setCode('');
    }
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-paper-deep px-6 pt-24 text-ink">
      <div className="relative z-10 mx-auto w-full max-w-xl text-center">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted">
          Ciné-club · Accès privé
        </p>
        <h1 className="mt-2 font-serif text-7xl leading-none sm:text-8xl">
          FilmLocker
        </h1>
        <p className="mb-8 mt-3 text-base text-muted sm:text-lg">
          Les dossiers de nos séances, rangés au chaud.
        </p>

        <form onSubmit={handleSubmit} className="mx-auto w-full max-w-xs">
          <label
            htmlFor="club-code"
            className="mb-2 block text-sm font-medium"
          >
            Code secret du club
          </label>
          <input
            id="club-code"
            type="password"
            required
            autoFocus
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              if (error) setError(false);
            }}
            placeholder="Code d'accès..."
            className="h-14 w-full rounded-xl border-2 border-brown bg-canvas text-center text-xl tracking-widest text-ink focus:outline-none focus:ring-2 focus:ring-coral"
          />

          {error && (
            <p role="alert" className="mt-2 text-sm font-medium text-red">
              Code incorrect, réessaie !
            </p>
          )}

          <button
            type="submit"
            disabled={checking || !code.trim()}
            className="mt-4 h-14 w-full rounded-xl bg-brown font-bold text-paper transition hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-50"
          >
            {checking ? 'Vérification...' : 'Ouvrir le casier'}
          </button>
        </form>
      </div>

      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-48 bg-blue"
      >
        <div className="absolute -top-8 left-1/2 h-8 w-48 -translate-x-1/2 rounded-t-xl bg-blue" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-32 bg-wine"
      >
        <div className="absolute -top-8 left-1/4 h-8 w-48 rounded-t-xl bg-wine" />
      </div>
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-16 bg-ink"
      >
        <div className="absolute -top-8 left-3/4 h-8 w-44 rounded-t-xl bg-ink" />
      </div>
    </div>
  );
}
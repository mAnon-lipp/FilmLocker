'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';
import type { TmdbMovieSelection } from '@/types/locker';

// 1. Rechercher un film sur TMDB en français
export async function searchTmdbMovies(query: string) {
  if (!query || query.trim().length < 2) return [];

  const apiKey = process.env.TMDB_API_KEY;
  const url = `https://api.themoviedb.org/3/search/movie?api_key=${apiKey}&query=${encodeURIComponent(
    query
  )}&language=fr-FR&include_adult=false`;

  const res = await fetch(url, { next: { revalidate: 3600 } });
  if (!res.ok) return [];

  const data = await res.json();
  return data.results.slice(0, 8).map((movie: any) => ({
    tmdbId: movie.id,
    title: movie.title,
    overview: movie.overview || 'Aucune description disponible.',
    releaseDate: movie.release_date || 'Inconnue',
    posterPath: movie.poster_path
      ? `https://image.tmdb.org/t/p/w500${movie.poster_path}`
      : null,
  }));
}

// 2. Récupérer toutes les séances pour le Casier (avec film + notes)
export async function getSessions() {
  return await prisma.session.findMany({
    orderBy: { watchedDate: 'desc' },
    include: {
      movie: true,
      reviews: {
        include: { user: true },
        orderBy: { updatedAt: 'asc' },
      },
    },
  });
}

// 3. Créer une nouvelle séance (en enregistrant le film s'il n'est pas encore en base)
export async function createSession(data: {
  watchedDate: string;
  status?: 'ACTIVE' | 'UPCOMING';
  reminderMinutesBefore?: number | null;
  movie: TmdbMovieSelection;
}) {
  const watchedDate = new Date(data.watchedDate);
  if (Number.isNaN(watchedDate.getTime())) {
    throw new Error('La date de la séance est invalide.');
  }

  const status = data.status ?? 'ACTIVE';
  if (status !== 'ACTIVE' && status !== 'UPCOMING') {
    throw new Error('Le statut de la séance est invalide.');
  }
  if (status === 'UPCOMING' && watchedDate <= new Date()) {
    throw new Error('Une séance planifiée doit avoir une date future.');
  }

  const reminderMinutesBefore =
    data.reminderMinutesBefore === undefined
      ? 1440
      : data.reminderMinutesBefore;
  if (
    reminderMinutesBefore !== null &&
    ![60, 1440].includes(reminderMinutesBefore)
  ) {
    throw new Error('Le délai de rappel est invalide.');
  }

  const movie = await prisma.movie.upsert({
    where: { tmdbId: data.movie.tmdbId },
    update: {},
    create: {
      tmdbId: data.movie.tmdbId,
      title: data.movie.title,
      overview: data.movie.overview,
      releaseDate: data.movie.releaseDate,
      posterPath: data.movie.posterPath,
    },
  });

  const session = await prisma.session.create({
    data: {
      watchedDate,
      status,
      reminderMinutesBefore,
      movieId: movie.id,
    },
  });

  revalidatePath('/');
  return session;
}

export async function updateScheduledSession(data: {
  sessionId: string;
  watchedDate: string;
  reminderMinutesBefore: number | null;
  movie: TmdbMovieSelection;
}) {
  const watchedDate = new Date(data.watchedDate);
  if (!data.sessionId || Number.isNaN(watchedDate.getTime())) {
    throw new Error('Les informations de la séance sont invalides.');
  }
  if (watchedDate <= new Date()) {
    throw new Error('La date de la séance doit être dans le futur.');
  }
  if (
    data.reminderMinutesBefore !== null &&
    ![60, 1440].includes(data.reminderMinutesBefore)
  ) {
    throw new Error('Le délai de rappel est invalide.');
  }
  if (!Number.isInteger(data.movie.tmdbId) || !data.movie.title.trim()) {
    throw new Error('Le film sélectionné est invalide.');
  }

  await prisma.$transaction(async (transaction) => {
    const existingSession = await transaction.session.findUnique({
      where: { id: data.sessionId },
      select: { status: true },
    });
    if (existingSession?.status !== 'UPCOMING') {
      throw new Error('Cette séance n’est plus planifiée.');
    }

    const movie = await transaction.movie.upsert({
      where: { tmdbId: data.movie.tmdbId },
      update: {},
      create: {
        tmdbId: data.movie.tmdbId,
        title: data.movie.title,
        overview: data.movie.overview,
        releaseDate: data.movie.releaseDate,
        posterPath: data.movie.posterPath,
      },
    });
    const result = await transaction.session.updateMany({
      where: { id: data.sessionId, status: 'UPCOMING' },
      data: {
        watchedDate,
        reminderMinutesBefore: data.reminderMinutesBefore,
        movieId: movie.id,
      },
    });
    if (result.count === 0) {
      throw new Error('Cette séance n’est plus planifiée.');
    }
  });

  revalidatePath('/');
}

export async function updateSessionReminder(
  sessionId: string,
  reminderMinutesBefore: number | null
) {
  if (
    !sessionId ||
    (reminderMinutesBefore !== null &&
      ![60, 1440].includes(reminderMinutesBefore))
  ) {
    throw new Error('Le rappel de la séance est invalide.');
  }

  const session = await prisma.session.update({
    where: { id: sessionId },
    data: { reminderMinutesBefore },
  });

  revalidatePath('/');
  return session;
}

export async function startScheduledSession(sessionId: string) {
  if (!sessionId) {
    throw new Error('Séance invalide.');
  }

  const result = await prisma.session.updateMany({
    where: {
      id: sessionId,
      status: 'UPCOMING',
      watchedDate: { lte: new Date() },
    },
    data: { status: 'ACTIVE' },
  });

  if (result.count === 0) {
    throw new Error('Cette séance ne peut pas encore être démarrée.');
  }

  revalidatePath('/');
}

export async function getTmdbMovieDetails(tmdbId: number) {
  if (!Number.isInteger(tmdbId) || tmdbId <= 0) {
    throw new Error('Identifiant de film invalide.');
  }

  const apiKey = process.env.TMDB_API_KEY;
  if (!apiKey) {
    throw new Error('La recherche de détails TMDB est indisponible.');
  }

  const url = new URL(`https://api.themoviedb.org/3/movie/${tmdbId}`);
  url.searchParams.set('api_key', apiKey);
  url.searchParams.set('language', 'fr-FR');
  url.searchParams.set('append_to_response', 'release_dates,keywords');

  const response = await fetch(url, { next: { revalidate: 86400 } });
  if (!response.ok) {
    throw new Error('Impossible de récupérer les détails du film sur TMDB.');
  }

  const data = await response.json();
  const releases = data.release_dates?.results ?? [];
  const preferredCountries = ['FR', 'GB', 'US'];
  const certification = preferredCountries
    .map(
      (country) =>
        releases.find((release: { iso_3166_1: string }) =>
          country === release.iso_3166_1
        )?.release_dates?.find(
          (releaseDate: { certification?: string }) =>
            releaseDate.certification?.trim()
        )?.certification
    )
    .find(Boolean);
  const keywords = data.keywords?.keywords ?? data.keywords?.results ?? [];

  return {
    genres: (data.genres ?? []).map(
      (genre: { id: number; name: string }) => genre.name
    ),
    certification: certification || null,
    certificationCountry: certification
      ? preferredCountries.find((country) =>
          releases
            .find((release: { iso_3166_1: string }) =>
              country === release.iso_3166_1
            )
            ?.release_dates?.some(
              (releaseDate: { certification?: string }) =>
                releaseDate.certification?.trim() === certification
            )
        ) ?? null
      : null,
    keywords: keywords
      .map((keyword: { id: number; name: string }) => keyword.name)
      .slice(0, 8),
  };
}

// 4. Ajouter ou modifier sa note et son commentaire sur une séance
export async function upsertReview(data: {
  sessionId: string;
  userId: string;
  rating: number;
  comment?: string;
}) {
  const review = await prisma.review.upsert({
    where: {
      userId_sessionId: {
        userId: data.userId,
        sessionId: data.sessionId,
      },
    },
    update: {
      rating: data.rating,
      comment: data.comment?.trim() || null,
    },
    create: {
      sessionId: data.sessionId,
      userId: data.userId,
      rating: data.rating,
      comment: data.comment?.trim() || null,
    },
  });

  revalidatePath('/');
  return review;
}

// 5. Clôturer une séance en cours pour la ranger dans le Casier
export async function archiveSession(sessionId: string) {
  const session = await prisma.session.update({
    where: { id: sessionId },
    data: { status: 'ARCHIVED' } as any,
  });

  revalidatePath('/');
  return session;
}

// 6. Supprimer une séance (et ses avis associés grâce au onDelete: Cascade)
export async function deleteSession(sessionId: string) {
  await prisma.session.delete({
    where: { id: sessionId },
  });

  revalidatePath('/');
}

export async function deleteScheduledSession(sessionId: string) {
  if (!sessionId) {
    throw new Error('Séance invalide.');
  }

  const result = await prisma.session.deleteMany({
    where: { id: sessionId, status: 'UPCOMING' },
  });
  if (result.count === 0) {
    throw new Error('Cette séance n’est plus planifiée.');
  }

  revalidatePath('/');
}
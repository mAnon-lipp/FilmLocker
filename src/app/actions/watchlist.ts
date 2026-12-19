'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

type WatchlistMovieInput = {
  tmdbId: number;
  title: string;
  overview: string;
  releaseDate: string;
  posterPath: string | null;
};

export async function getWatchlist() {
  return prisma.watchlistEntry.findMany({
    orderBy: [{ votes: { _count: 'desc' } }, { createdAt: 'desc' }],
    include: {
      movie: true,
      proposedBy: true,
      votes: { include: { user: true } },
    },
  });
}

export async function addWatchlistMovie(
  userId: string,
  movie: WatchlistMovieInput
) {
  if (!userId || !Number.isInteger(movie.tmdbId) || !movie.title.trim()) {
    throw new Error('Les informations du film sont incomplètes.');
  }

  const savedMovie = await prisma.movie.upsert({
    where: { tmdbId: movie.tmdbId },
    update: {},
    create: {
      tmdbId: movie.tmdbId,
      title: movie.title,
      overview: movie.overview,
      releaseDate: movie.releaseDate,
      posterPath: movie.posterPath,
    },
  });

  const entry = await prisma.watchlistEntry.upsert({
    where: { movieId: savedMovie.id },
    update: {},
    create: { movieId: savedMovie.id, proposedById: userId },
  });

  revalidatePath('/');
  return entry;
}

export async function toggleWatchlistVote(entryId: string, userId: string) {
  if (!entryId || !userId) {
    throw new Error('Vote invalide.');
  }

  const existingVote = await prisma.watchlistVote.findUnique({
    where: { entryId_userId: { entryId, userId } },
  });

  if (existingVote) {
    await prisma.watchlistVote.delete({ where: { id: existingVote.id } });
  } else {
    await prisma.watchlistVote.create({ data: { entryId, userId } });
  }

  revalidatePath('/');
}

export async function removeWatchlistEntry(entryId: string) {
  if (!entryId) {
    throw new Error('Film invalide.');
  }

  await prisma.watchlistEntry.delete({ where: { id: entryId } });
  revalidatePath('/');
}

'use server';

import { prisma } from '@/lib/prisma';
import { revalidatePath } from 'next/cache';

export async function getUsers() {
  return await prisma.user.findMany({
    orderBy: { createdAt: 'asc' },
  });
}

export async function createUser(data: {
  name: string;
  bio?: string;
  avatarUrl?: string;
}) {
  const user = await prisma.user.create({
    data: {
      name: data.name.trim(),
      bio: data.bio?.trim() || null,
      avatarUrl: data.avatarUrl || null,
    },
  });

  revalidatePath('/');
  return user;
}

export async function updateUser(
  userId: string,
  data: {
    name: string;
    bio?: string;
    avatarUrl?: string;
  }
) {
  const user = await prisma.user.update({
    where: { id: userId },
    data: {
      name: data.name.trim(),
      bio: data.bio?.trim() || null,
      ...(data.avatarUrl !== undefined ? { avatarUrl: data.avatarUrl } : {}),
    },
  });

  revalidatePath('/');
  return user;
}
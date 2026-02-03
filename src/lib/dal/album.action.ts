'use server'

import { albums } from '@/drizzle/schema'
import { db } from '@/lib/db'
import { and, eq } from 'drizzle-orm'
import { requireUser } from '../auth/requiredUser'

export async function saveAlbum(albumId: string) {
  const userId = await requireUser()

  await db
    .insert(albums)
    .values({
      userId: userId!,
      albumId,
    })
    .onConflictDoNothing()
}

export async function unsaveAlbum(albumId: string) {
  const userId = await requireUser()

  await db
    .delete(albums)
    .where(
      and(
        eq(albums.userId, userId!),
        eq(albums.albumId, albumId),
      ),
    )
}

export async function getSavedAlbums() {
  const userId = await requireUser()

  return await db
    .select()
    .from(albums)
    .where(eq(albums.userId, userId!))
}

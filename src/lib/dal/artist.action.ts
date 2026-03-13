'use server'

import { followedArtists } from '@/drizzle/schema'
import { db } from '@/lib/db'
import { and, desc, eq } from 'drizzle-orm'
import { requireUser } from '../auth/requiredUser'

export async function followArtist(artistId: string) {
	const userId = await requireUser()


	await db
		.insert(followedArtists)
		.values({
			userId: userId!,
			artistId,
		})
		.onConflictDoNothing()
}

export async function unfollowArtist(artistId: string) {
	const userId = await requireUser()


	await db
		.delete(followedArtists)
		.where(
			and(
				eq(followedArtists.userId, userId!),
				eq(followedArtists.artistId, artistId),
			),
		)
}

export async function getFollowedArtists() {
	const userId = await requireUser()


	return await db
		.select()
		.from(followedArtists)
		.where(eq(followedArtists.userId, userId!))
		.orderBy(desc(followedArtists.followedAt))
}

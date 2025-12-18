'use server'

import {
	likedTracks
} from '@/drizzle/schema'
import { db } from '@/lib/db'
import { and, desc, eq } from 'drizzle-orm'

const USER_ID = 'nishu'

// By disjoining like & unlike we take care of double & concurrent clicks
export async function likeSong(trackId: string) {
	await db
		.insert(likedTracks)
		.values({
			userId: USER_ID,
			trackId,
		})
		.onConflictDoNothing()
}
export async function unlikeSong(trackId: string) {
	await db
		.delete(likedTracks)
		.where(
			and(eq(likedTracks.userId, USER_ID), eq(likedTracks.trackId, trackId))
		)
}

export async function isLiked(trackId: string) {
	const rows = await db
		.select()
		.from(likedTracks)
		.where(
			and(eq(likedTracks.userId, USER_ID), eq(likedTracks.trackId, trackId))
		)

	return rows.length > 0
}

export async function getLikedSongs() {
	const rows = await db
		.select({
			trackId: likedTracks.trackId,
		})
		.from(likedTracks)
		.where(eq(likedTracks.userId, USER_ID))
		.orderBy(desc(likedTracks.likedAt))

	return rows.map((r) => r.trackId)
}

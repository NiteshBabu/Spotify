'use server'

import {
	playlists,
	playlistTracks,
	recentlyPlayed,
} from '@/drizzle/schema.sqlite'
import { db } from '@/lib/db'
import { auth } from '@clerk/nextjs/server'
import { and, desc, eq, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { requireUser } from '../auth/requiredUser'
import { getLikedPlaylist } from './playlist.action'

// By disjoining like & unlike we take care of double & concurrent clicks
export async function likeSong(trackId: string) {
	await requireUser()

	let likedPlaylist = await getLikedPlaylist()

	await db.transaction(async (tx) => {
		const inserted = await tx
			.insert(playlistTracks)
			.values({
				playlistId: likedPlaylist.id,
				trackId,
			})
			.onConflictDoNothing()
			.returning({ id: playlistTracks.trackId })

		if (inserted.length > 0) {
			await tx
				.update(playlists)
				.set({
					trackCount: sql`${playlists.trackCount} + 1`,
				})
				.where(eq(playlists.id, likedPlaylist.id))
		}
	})
}

export async function unlikeSong(trackId: string) {
	const userId = await requireUser()
	if (!userId) return

	const likedPlaylist = await getLikedPlaylist()

	await db.transaction(async (tx) => {
		const deleted = await tx
			.delete(playlistTracks)
			.where(
				and(
					eq(playlistTracks.playlistId, likedPlaylist.id),
					eq(playlistTracks.trackId, trackId)
				)
			)
			.returning({ id: playlistTracks.trackId })

		if (deleted.length > 0) {
			await tx
				.update(playlists)
				.set({
					trackCount: sql`${playlists.trackCount} - 1`,
				})
				.where(eq(playlists.id, likedPlaylist.id))
		}
	})
}

export async function isLiked(trackId: string) {
	const likedPlaylist = await getLikedPlaylist()
	if (!likedPlaylist) return false

	const row = await db
		.select()
		.from(playlistTracks)
		.where(
			and(
				eq(playlistTracks.playlistId, likedPlaylist.id),
				eq(playlistTracks.trackId, trackId)
			)
		)
		.limit(1)

	return row.length > 0
}

export async function getLikedSongs() {
	const { userId } = await auth()
	if (!userId) return []

	return await db
		.select({
			trackId: playlistTracks.trackId,
			likedAt: playlistTracks.createdAt,
		})
		.from(playlistTracks)
		.innerJoin(playlists, eq(playlists.id, playlistTracks.playlistId))
		.where(and(eq(playlists.userId, userId), eq(playlists.isLiked, 1)))
		.orderBy(desc(playlistTracks.createdAt))
}

export async function logRecentlyPlayed(trackId: string) {
	const userId = await requireUser()

	await db.insert(recentlyPlayed).values({
		id: nanoid(),
		userId: userId,
		trackId,
	})
}

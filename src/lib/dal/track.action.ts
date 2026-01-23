'use server'

import { playlists, playlistTracks, recentlyPlayed } from '@/drizzle/schema'
import { db } from '@/lib/db'
import { auth } from '@clerk/nextjs/server'
import { and, desc, eq, sql } from 'drizzle-orm'
import { requireUser } from '../auth/requiredUser'
import { LibraryItemBase } from '../parseSpotifyItems'
import { getLikedPlaylist } from './playlist.action'

// By disjoining like & unlike we take care of double & concurrent clicks
export async function likeSong(trackId: string) {
	await requireUser()

	let likedPlaylist = await getLikedPlaylist()
	if (!likedPlaylist) return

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
					updatedAt: new Date(),
				})
				.where(eq(playlists.id, likedPlaylist.id))
		}
	})
}

export async function unlikeSong(trackId: string) {
	const userId = await requireUser()


	const likedPlaylist = await getLikedPlaylist()
	if (!likedPlaylist) return

	await db.transaction(async (tx) => {
		const deleted = await tx
			.delete(playlistTracks)
			.where(
				and(
					eq(playlistTracks.playlistId, likedPlaylist.id),
					eq(playlistTracks.trackId, trackId),
				),
			)
			.returning({ id: playlistTracks.trackId })

		if (deleted.length > 0) {
			await tx
				.update(playlists)
				.set({
					trackCount: sql`${playlists.trackCount} - 1`,
					updatedAt: new Date(),
				})
				.where(eq(playlists.id, likedPlaylist.id))
		}
	})
}

export async function getLikedSong(trackId: string) {
	const { userId } = await auth()

	null

	const [row] = await db
		.select({
			trackId: playlistTracks.trackId,
			likedAt: playlistTracks.createdAt,
		})
		.from(playlistTracks)
		.innerJoin(playlists, eq(playlists.id, playlistTracks.playlistId))
		.where(
			and(
				eq(playlists.userId, userId!),
				eq(playlists.isLiked, 1),
				eq(playlistTracks.playlistId, playlists.id),
				eq(playlistTracks.trackId, trackId),
			),
		)
		.limit(1)

	return row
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
		.where(and(eq(playlists.userId, userId!), eq(playlists.isLiked, 1)))
		.orderBy(desc(playlistTracks.createdAt))
}

export async function logRecentlyPlayed(
	track: LibraryItemBase & { type: 'track' },
) {
	try {
		const userId = await requireUser()
		await db
			.insert(recentlyPlayed)
			.values({
				userId: userId!,
				trackId: track.id,
				trackSnapshot: track,
			})
			.onConflictDoUpdate({
				target: [recentlyPlayed.userId, recentlyPlayed.trackId],
				set: {
					playedAt: new Date(),
					trackSnapshot: track,
				},
			})
	} catch (e) {
		console.log(e)
	}
}
export async function getRecentlyPlayed() {
	const userId = await requireUser()


	const rows = await db
		.select()
		.from(recentlyPlayed)
		.where(eq(recentlyPlayed.userId, userId!))
		.orderBy(desc(recentlyPlayed.playedAt))
		.limit(30)

	// Maybe put recently played in featured section & then dominant color is required
	// const colors = await Promise.all(
	// 	rows.map(
	// 		async (r) => await extractColorFromImageUrl(r.trackSnapshot.image),
	// 	),
	// )
	// return rows.map((r, index) => ({ ...r, color: colors[index] }))
	return rows as RecentlyPlayed[]
}

type RecentlyPlayed = {
	userId: string
	trackId: string
	trackSnapshot: LibraryItemBase & { type: 'track' }
	playedAt: Date
}

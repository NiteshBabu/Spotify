'use server'

import {
	followedArtists,
	likedTracks,
	playlists,
	playlistTracks,
	recentlyPlayed,
} from '@/drizzle/schema.sqlite'
import { ITrack } from '@/interfaces/track'
import { db } from '@/lib/db'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { revalidatePath } from 'next/cache'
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

export async function createPlaylist() {
	const [existingPlaylists] = await db
		.select({
			count: sql<number>`count(*)`,
		})
		.from(playlists)
		.where(eq(playlists.userId, USER_ID))

	const id = nanoid()
	const name = `MyPlaylist#${existingPlaylists.count + 1}`

	const [playlist] = await db
		.insert(playlists)
		.values({
			id,
			name,
			userId: USER_ID,
		})
		.returning()

	return playlist
}

export async function updatePlaylist(
	id: string,
	data: { name?: string; description?: string; image?: string }
) {
	await db.update(playlists).set(data).where(eq(playlists.id, id))
}

export async function deletePlaylist(playlistId: string) {
	await db.delete(playlists).where(eq(playlists.id, playlistId))

	await db
		.delete(playlistTracks)
		.where(eq(playlistTracks.playlistId, playlistId))
}

export async function getPlaylist(id: string) {
	const rows = await db
		.select()
		.from(playlists)
		.where(eq(playlists.id, id))
		.limit(1)
	const playlistTracksRows = await db
		.select()
		.from(playlistTracks)
		.where(eq(playlistTracks.playlistId, id))
		.orderBy(desc(playlistTracks.addedAt))
	return { playlist: rows[0], tracks: playlistTracksRows }
}

export async function getPlaylists() {
	return await db
		.select({
			...playlists,
			totalTracks: sql<number>`count(${playlistTracks.trackId})`,
		})
		.from(playlists)
		.leftJoin(playlistTracks, eq(playlistTracks.playlistId, playlists.id))
		.groupBy(playlists.id)
		.orderBy(desc(playlists.updatedAt))
}

export async function addToPlaylist(playlistId: string, track: ITrack) {
	await db
		.insert(playlistTracks)
		.values({
			playlistId,
			trackId: track.id,
		})
		.onConflictDoNothing()

	await db
		.update(playlists)
		.set({
			image: track.album.images[0]?.url,
		})
		.where(and(eq(playlists.id, playlistId), isNull(playlists.image)))

	revalidatePath(`/playlist/${playlistId}`)
}

export async function removeFromPlaylist(playlistId: string, trackId: string) {
	await db
		.delete(playlistTracks)
		.where(
			and(
				eq(playlistTracks.playlistId, playlistId),
				eq(playlistTracks.trackId, trackId)
			)
		)

	revalidatePath(`/playlist/${playlistId}`)
}

export async function followArtist(artistId: string) {
	await db
		.insert(followedArtists)
		.values({
			userId: USER_ID,
			artistId,
		})
		.onConflictDoNothing()
}

export async function unfollowArtist(artistId: string) {
	await db
		.delete(followedArtists)
		.where(
			and(
				eq(followedArtists.userId, USER_ID),
				eq(followedArtists.artistId, artistId)
			)
		)
}

export async function getfollowedArtists() {
	return await db
		.select()
		.from(followedArtists)
		.where(eq(followedArtists.userId, USER_ID))
}

export async function logRecentlyPlayed(trackId: string) {
	await db.insert(recentlyPlayed).values({
		id: nanoid(),
		userId: USER_ID,
		trackId,
	})
}

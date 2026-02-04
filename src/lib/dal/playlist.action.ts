'use server'

import {
	curatedItems,
	pinnedPlaylists,
	playlists,
	playlistTracks,
} from '@/drizzle/schema'
import { ITrack } from '@/interfaces/track'
import { db } from '@/lib/db'
import { and, asc, desc, eq, isNull, sql } from 'drizzle-orm'
import { nanoid } from 'nanoid'
import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { requireUser } from '../auth/requiredUser'
import { LibraryItemBase, parseSpotifyItem } from '../parseSpotifyItems'
import { spotifyExternalFetch, spotifyFetch } from '../spotify.server'
import { tryFetch } from '../utils'
import { getUser } from './user.action'


export async function createFolder(parentId?: string | null, customName?: string) {
	const userId = await requireUser()

	let name = customName

	if (!name) {
		const [existingFolders] = await db
			.select({
				count: sql<number>`count(*)`,
			})
			.from(playlists)
			.where(and(eq(playlists.userId, userId!), eq(playlists.type, 'folder')))

		name = `Folder #${existingFolders.count + 1}`
	}

	const id = nanoid()

	const [folder] = await db
		.insert(playlists)
		.values({
			id,
			name,
			userId: userId!,
			parentId: parentId || null,
			type: 'folder',
			trackCount: 0,
		})
		.returning()

	return folder
}

export async function getFolders() {
	const userId = await requireUser()

	return await db
		.select()
		.from(playlists)
		.where(and(eq(playlists.userId, userId!), eq(playlists.type, 'folder')))
		.orderBy(desc(playlists.position))
}

export async function getFolder(folderId: string) {
	const userId = await requireUser()

	const [folder] = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.id, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'folder')
			)
		)

	if (!folder) throw new Error('Folder not found')

	return folder
}

export async function getFolderContents(folderId: string) {
	const userId = await requireUser()

	const subfolders = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'folder')
			)
		)
		.orderBy(playlists.position)

	const folderPlaylists = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'playlist')
			)
		)
		.orderBy(playlists.position)

	return {
		folders: subfolders,
		playlists: folderPlaylists,
	}
}

export async function updateFolder(
	folderId: string,
	data: { name?: string; image?: string; isExpanded?: boolean }
) {
	const userId = await requireUser()

	const updateData: any = {}
	if (data.name !== undefined) updateData.name = data.name
	if (data.image !== undefined) updateData.image = data.image
	if (data.isExpanded !== undefined)
		updateData.isExpanded = data.isExpanded ? 1 : 0

	await db
		.update(playlists)
		.set({ ...updateData, updatedAt: new Date() })
		.where(
			and(
				eq(playlists.userId, userId!),
				eq(playlists.id, folderId),
				eq(playlists.type, 'folder')
			)
		)
}

export async function deleteFolder(folderId: string) {
	const userId = await requireUser()

	const subfolders = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'folder')
			)
		)

	for (const subfolder of subfolders) {
		await deleteFolder(subfolder.id)
	}

	await db
		.update(playlists)
		.set({ parentId: null })
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'playlist')
			)
		)

	await db
		.delete(playlists)
		.where(
			and(
				eq(playlists.userId, userId!),
				eq(playlists.id, folderId),
				eq(playlists.type, 'folder')
			)
		)

}

export async function moveToFolder(
	itemId: string,
	itemType: 'playlist' | 'folder',
	targetFolderId: string | null
) {
	const userId = await requireUser()

	if (itemType === 'folder' && targetFolderId === itemId) {
		throw new Error('Cannot move folder into itself')
	}

	await db
		.update(playlists)
		.set({ parentId: targetFolderId, updatedAt: new Date() })
		.where(
			and(
				eq(playlists.id, itemId),
				eq(playlists.userId, userId!),
				eq(playlists.type, itemType)
			)
		)

}

export async function getRootItems() {
	const userId = await requireUser()

	const rootFolders = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.userId, userId!),
				isNull(playlists.parentId),
				eq(playlists.type, 'folder')
			)
		)
		.orderBy(playlists.position)

	const rootPlaylists = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.userId, userId!),
				isNull(playlists.parentId),
				eq(playlists.type, 'playlist'),
				eq(playlists.isLiked, 0)
			)
		)
		.orderBy(desc(playlists.updatedAt))

	return {
		folders: rootFolders,
		playlists: rootPlaylists,
	}
}

export async function getLibraryItems() {
	const userId = await requireUser()

	return await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.userId, userId!),
				eq(playlists.isLiked, 0)
			)
		)
		.orderBy(desc(playlists.updatedAt))

}

export async function getFolderPlaylistCount(
	folderId: string
): Promise<number> {
	const userId = await requireUser()

	const [{ count: directCount }] = await db
		.select({ count: sql<number>`count(*)` })
		.from(playlists)
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'playlist')
			)
		)

	const subfolders = await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.parentId, folderId),
				eq(playlists.userId, userId!),
				eq(playlists.type, 'folder')
			)
		)

	let subfolderCount = 0
	for (const subfolder of subfolders) {
		subfolderCount += await getFolderPlaylistCount(subfolder.id)
	}

	return directCount + subfolderCount
}


export async function getLikedPlaylist() {
	const userId = await requireUser()

	const [likedPlaylist] = await db
		.select()
		.from(playlists)
		.where(and(eq(playlists.userId, userId!), eq(playlists.isLiked, 1)))

	const playlist =
		likedPlaylist ??
		(
			await db
				.insert(playlists)
				.values({
					id: nanoid(),
					name: 'Liked Songs',
					userId: userId!,
					image: '/liked-songs.png',
					isLiked: 1,
					position: 0,

				})
				.returning()
		)[0]

	return playlist

}

export async function createPlaylist(parentId?: string | null) {
	const userId = await requireUser()


	const existingPlaylists = await db
		.select()
		.from(playlists)
		.where(and(
			eq(playlists.userId, userId!),
			eq(playlists.type, 'playlist'),
			eq(playlists.source, 'local'),
			eq(playlists.isLiked, 0)
		))

	const id = nanoid()
	const name = `MyPlaylist#${existingPlaylists.length + 1}`

	const [playlist] = await db
		.insert(playlists)
		.values({
			id,
			name,
			userId: userId!,
			parentId: parentId || null
		})
		.returning()

	return playlist
}

export async function updatePlaylist(
	playlistId: string,
	data: { name?: string; description?: string; image?: string },
) {
	const userId = await requireUser()


	await db
		.update(playlists)
		.set(data)
		.where(and(eq(playlists.userId, userId!), eq(playlists.id, playlistId)))
}

export async function deletePlaylist(playlistId: string) {
	const userId = await requireUser()


	await db
		.delete(playlists)
		.where(and(eq(playlists.userId, userId!), eq(playlists.id, playlistId)))

	await db
		.delete(playlistTracks)
		.where(eq(playlistTracks.playlistId, playlistId))
}

export async function getPlaylist(playlistId: string) {
	const [playlist] = await db
		.select()
		.from(playlists)
		.where(and(eq(playlists.id, playlistId)))

	if (!playlist || playlist.source === 'external') {
		let externalPlaylist
		try {
			externalPlaylist = await tryFetch(
				() => spotifyFetch(`playlists/${playlistId}`),
				() => spotifyExternalFetch(`playlist?id=${playlistId}`),
			)
		} catch (e) {
			console.warn(e)
			return redirect('/errors?msg="external-api-rate-limit-exceeded"')
		}

		return {
			playlist: parseSpotifyItem(externalPlaylist),
			tracks: externalPlaylist.tracks?.items.map(
				({ track }: { track: ITrack }) => track,
			),
			user: null,
			source: 'external',
		}
	}

	const tracks = await db
		.select()
		.from(playlistTracks)
		.where(eq(playlistTracks.playlistId, playlistId))
		.orderBy(desc(playlistTracks.createdAt))

	return {
		playlist: playlist,
		tracks,
		user: playlist?.type === 'playlist' ? await getUser(playlist.userId) : null,
		source: playlist.source,
	}
}

export async function getPlaylists() {
	const userId = await requireUser()
	return await db
		.select()
		.from(playlists)
		.where(
			and(
				eq(playlists.userId, userId!),
				eq(playlists.isLiked, 0),
				eq(playlists.type, 'playlist')
			)
		)
		.orderBy(desc(playlists.updatedAt))
}

export async function addToPlaylist(
	playlistId: string,
	track: ITrack & LibraryItemBase & { type: 'track' },
) {
	console.log('Adding to playlist action', playlistId, track.id)
	const userId = await requireUser()


	const [playlist] = await db
		.select()
		.from(playlists)
		.where(and(eq(playlists.userId, userId!), eq(playlists.id, playlistId)))

	if (!playlist) throw new Error('Unauthorized')
	console.log('Adding to playlist', playlistId, track.id)
	await db.transaction(async (tx) => {
		const inserted = await tx
			.insert(playlistTracks)
			.values({
				playlistId: playlist.id,
				trackId: track.id,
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
				.where(eq(playlists.id, playlist.id))
		}
		console.log('Inserted to playlist', inserted)
		await tx
			.update(playlists)
			.set({
				image: track.album?.images[0]?.url ?? track.image,
			})
			.where(and(eq(playlists.id, playlistId), isNull(playlists.image)))
	})

	revalidatePath(`/playlist/${playlistId}`)
}

export async function removeFromPlaylist(playlistId: string, track: ITrack) {
	const userId = await requireUser()


	const [playlist] = await db
		.select()
		.from(playlists)
		.where(and(eq(playlists.userId, userId!), eq(playlists.id, playlistId)))

	if (!playlist) throw new Error('Unauthorized')

	await db.transaction(async (tx) => {
		const deleted = await tx
			.delete(playlistTracks)
			.where(
				and(
					eq(playlistTracks.playlistId, playlist.id),
					eq(playlistTracks.trackId, track.id),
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
				.where(eq(playlists.id, playlist.id))
		}
	})

	revalidatePath(`/playlist/${playlistId}`)
}

export async function createUserPinnedPlaylists(
	playlistId: string,
	position: number,
) {
	const userId = await requireUser()


	await db.insert(pinnedPlaylists).values({
		userId: userId!,
		playlistId: playlistId,
		position: position ?? 0,
	})
}

export async function followPlaylist<
	T extends LibraryItemBase & { type: 'playlist' },
>(playlist: T) {
	const userId = await requireUser()


	try {
		await db.insert(playlists).values({
			id: playlist.id,
			type: 'playlist',
			source: 'external',
			userId: userId!,
			name: playlist.title,
			image: playlist.image,
			trackCount: playlist.trackCount,
		})
		return {
			ok: true,
		}
	} catch (e) {
		return {
			ok: false,
			error: e,
		}
	}
}
export async function unfollowPlaylist<
	T extends LibraryItemBase & { type: 'playlist' },
>(playlist: T) {
	const userId = await requireUser()



	try {
		await db
			.delete(playlists)
			.where(and(eq(playlists.userId, userId!), eq(playlists.id, playlist.id)))
		unpinPlaylist(playlist.id)
		return {
			ok: true,
		}
	} catch (e) {
		return {
			ok: false,
			error: e,
		}
	}
}

export async function pinPlaylist(playlistId: string) {
	const userId = await requireUser()


	const [{ count: pinnedPlaylistsCount }] = await db
		.select({ count: sql<number>`count(*)` })
		.from(pinnedPlaylists)
		.where(eq(pinnedPlaylists.userId, userId!))

	if (pinnedPlaylistsCount > 4) {
		throw new Error("You're out of pins, max 4 pins!")
	}

	try {
		await db.insert(pinnedPlaylists).values({
			playlistId: playlistId,
			userId: userId!,
			position: 0,
		})
		return {
			ok: true,
		}
	} catch (e) {
		return {
			ok: false,
			error: e,
		}
	}
}

export async function unpinPlaylist(playlistId: string) {
	const userId = await requireUser()


	try {
		await db
			.delete(pinnedPlaylists)
			.where(
				and(
					eq(pinnedPlaylists.userId, userId!),
					eq(pinnedPlaylists.playlistId, playlistId),
				),
			)
		return {
			ok: true,
		}
	} catch (e) {
		return {
			ok: false,
			error: e,
		}
	}
}
export async function getPinnedPlaylists() {
	const userId = await requireUser()


	return await db
		.select()
		.from(pinnedPlaylists)
		.where(eq(pinnedPlaylists.userId, userId!))
}


export async function createCuratedItem(item: { id: string, snapshot: any }) {
	return await db
		.insert(curatedItems)
		.values({
			id: item.id,
			snapshot: item.snapshot,
		}).onConflictDoNothing()
}

export async function getCuratedItems() {
	const topPlaylists = [
		"37i9dQZEVXbMDoHDwVN2tF",
		"37i9dQZEVXbKXQ4mDTEBXq",
		"37i9dQZEVXbKyJS56d1pgi",
		"37i9dQZEVXbLRQDuF5jeBp",
		"37i9dQZEVXbLZ52XmnySJg",
		"37i9dQZEVXbLnolsZ8PSNw",
		"37i9dQZEVXbNfM2w2mq1B8",
		"37i9dQZEVXbNxXF4SkHj9F",
		"37i9dQZEVXbO3qyFxbkOE1",
		"37i9dQZEVXbOa2lmxNORXQ",
	]

	let curatedItemsRows = await db.select().from(curatedItems).orderBy(asc(curatedItems.position))

	if (curatedItemsRows.length < topPlaylists.length) {
		await Promise.all(topPlaylists.map(async (id) => {
			const externalPlaylist = await tryFetch(
				() => spotifyFetch(`playlists/${id}`),
				() => spotifyExternalFetch(`playlist?id=${id}`),
			)
			const parsedItem = parseSpotifyItem(externalPlaylist)
			if (parsedItem) {
				await createCuratedItem({ id: parsedItem.id, snapshot: parsedItem })
			}
			await new Promise((resolve) => setTimeout(resolve, 500)) // To avoid external api rate limits
		}))

		curatedItemsRows = await db.select().from(curatedItems).orderBy(asc(curatedItems.position))
	}

	return curatedItemsRows
}

import { IAlbum } from '@/interfaces/albums'
import { IEntityType } from '@/interfaces/spotify'
import { ITrack } from '@/interfaces/track'
import { clsx, type ClassValue } from 'clsx'
import { formatDuration, intervalToDuration } from 'date-fns'
import { twMerge } from 'tailwind-merge'
import { getPlaylist } from './dal/playlist.action'
import { LibraryFolderItem, LibraryItemBase, parseSpotifyItem } from './parseSpotifyItems'
import { spotifyClientFetch } from './spotify.client'

export interface FolderTree extends LibraryFolderItem {
	children: FolderTree[]
}

export function buildFolderTree(folders: LibraryFolderItem[]): FolderTree[] {
	const folderMap = new Map<string, FolderTree>()
	const rootFolders: FolderTree[] = []

	folders.forEach((folder) => {
		folderMap.set(folder.id, { ...folder, children: [] })
	})

	folders.forEach((folder) => {
		const node = folderMap.get(folder.id)!
		if (folder.parentId && folderMap.has(folder.parentId)) {
			folderMap.get(folder.parentId)!.children.push(node)
		} else {
			rootFolders.push(node)
		}
	})

	return rootFolders
}

export function formatDurationHuman(ms: number, type = 'long') {
	const duration = intervalToDuration({ start: 0, end: ms })
	return type === 'long'
		? formatDuration(duration, {
			format: ['hours', 'minutes', 'seconds'],
			zero: false,
			delimiter: ' ',
		})
		: `${duration.minutes ?? '0'}:${duration.seconds?.toString().padStart(2, '0') ?? '00'
		}`
}

export function cn(...inputs: ClassValue[]) {
	return twMerge(clsx(inputs))
}

export function spotifyPlays(track: { id: string; popularity: number }) {
	return Math.floor(
		Math.pow(track.popularity ?? (Math.random() * 10) / 100, 2) * 100_000_000
	).toLocaleString()
}

export const sortTimeByType: Record<
	Exclude<IEntityType, 'category'>,
	(i: any) => Date | undefined
> = {
	playlist: (i) => i.updatedAt,
	folder: (i) => i.createdAt,
	track: (i) => i.likedAt,
	artist: (i) => i.followedAt,
	album: (i) => i.createdAt,
}

export async function getFirstTrack(
	node: LibraryItemBase
): Promise<(LibraryItemBase & { type: 'track' }) | null> {
	switch (node.type) {
		case 'track':
			return parseSpotifyItem(node) as LibraryItemBase & { type: 'track' }

		case 'playlist': {
			const playlist = await getPlaylist(node.id)

			const first = playlist.tracks?.[0]
			const trackId = first?.trackId ?? first?.id

			if (!trackId) return null

			const track = await spotifyClientFetch<ITrack>(`/tracks/${trackId}`)
			return parseSpotifyItem(track) as LibraryItemBase & { type: 'track' }
		}
		case 'album': {
			const album = await spotifyClientFetch<IAlbum>(`/albums/${node.id}`)
			const first = album.tracks.items[0]
			return parseSpotifyItem({
				...first,
				images: [
					{
						url: album.images[0].url,
					},
				],
			}) as LibraryItemBase & { type: 'track' }
		}
		case 'artist': {
			const { tracks }: { tracks: ITrack[] } = await spotifyClientFetch(
				`/artists/${node.id}/top-tracks`
			)
			const first = tracks[0]
			return parseSpotifyItem(first) as LibraryItemBase & { type: 'track' }
		}

		default:
			return null
	}
}

export async function getAllTracks(
	node: LibraryItemBase
): Promise<(LibraryItemBase & { type: 'track' })[]> {
	switch (node.type) {
		case 'track':
			return [parseSpotifyItem(node) as LibraryItemBase & { type: 'track' }]

		case 'playlist': {
			const playlist = await getPlaylist(node.id)

			if (!playlist.tracks || playlist.tracks.length === 0) return []

			// Check if tracks are already ITrack objects (external source)
			const firstTrack = playlist.tracks[0] as any
			if (firstTrack.type === 'track' || firstTrack.name) {
				// Already have full track objects
				return (playlist.tracks as any[])
					.filter(Boolean)
					.map((track: any) => parseSpotifyItem(track) as LibraryItemBase & { type: 'track' })
			}

			// Get all track IDs (from database)
			const trackIds = playlist.tracks
				.map((track: any) => track.trackId ?? track.id)
				.filter(Boolean)

			if (trackIds.length === 0) return []

			// Fetch tracks in batches of 50 (Spotify API limit)
			const batchSize = 50
			const batches: ITrack[][] = []

			for (let i = 0; i < trackIds.length; i += batchSize) {
				const batchIds = trackIds.slice(i, i + batchSize)
				const tracks = await spotifyClientFetch<{ tracks: ITrack[] }>(
					`/tracks?ids=${batchIds.join(',')}`
				)
				batches.push(tracks.tracks)
			}

			// Flatten and parse all tracks
			return batches
				.flat()
				.filter(Boolean)
				.map((track: ITrack) => parseSpotifyItem(track) as LibraryItemBase & { type: 'track' })
		}

		case 'album': {
			const album = await spotifyClientFetch<IAlbum>(`/albums/${node.id}`)
			
			if (!album.tracks || !album.tracks.items) return []

			return album.tracks.items.map((track) =>
				parseSpotifyItem({
					...track,
					images: [
						{
							url: album.images[0].url,
						},
					],
				}) as LibraryItemBase & { type: 'track' }
			)
		}

		case 'artist': {
			const { tracks }: { tracks: ITrack[] } = await spotifyClientFetch(
				`/artists/${node.id}/top-tracks`
			)
			
			if (!tracks || tracks.length === 0) return []

			return tracks.map((track) =>
				parseSpotifyItem(track) as LibraryItemBase & { type: 'track' }
			)
		}

		default:
			return []
	}
}

export async function tryFetch<T>(...fns: Array<() => Promise<T>>): Promise<T> {
	let lastError: unknown

	for (const fn of fns) {
		try {
			return await fn()
		} catch (err) {
			lastError = err
		}
	}

	throw lastError
}


export function getHighQualityImageUrl(url: string | undefined, size: number = 750): string | undefined {
	if (!url) return url
	
	// Match Google user content URLs with size parameters
	if (url.includes('googleusercontent.com') || url.includes('ggpht.com') || url.includes('ytimg.com')) {
		// Replace existing w/h parameters with higher quality ones
		return url
			.replace(/=w\d+-h\d+(-[a-z0-9-]*)?$/i, `=w${size}-h${size}-l90-rj`)
			.replace(/=s\d+(-[a-z0-9-]*)?$/i, `=s${size}-c`)
	}
	
	return url
}

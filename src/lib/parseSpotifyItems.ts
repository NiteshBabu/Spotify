// Normalise spotify data for BrowseCards
export interface LibraryBase {
	id: string
	href?: string
	image?: string
	isPinned?: boolean
	title: string
	subtitles?: {
		text: string
		href?: string
	}[]
}
export interface LibraryTrackItem extends LibraryBase {
	type: 'track'
	titleHref: string
	likedAt?: Date
}

export interface LibraryCategoryItem extends LibraryBase {
	type: 'category'
}
export interface LibraryAlbumItem extends LibraryBase {
	type: 'album'
	titleHref: string
	color: {
		r: string
		g: string
		b: string
		hex: string
	}
	savedAt?: Date
}
export interface LibraryArtistItem extends LibraryBase {
	type: 'artist'
	followedAt?: Date
}

export interface LibraryRootItem extends LibraryBase {
	type: 'playlist' | 'folder'
	isLiked: number
	userId: string
	parentId: string | null
	position: number
	trackCount?: number
	source?: string
	createdAt?: Date
	updatedAt?: Date
	isExpanded?: boolean
	playlistCount?: number
	folderCount?: number
}

export interface LibraryFolderItem extends LibraryBase {
	type: 'folder'
	userId: string
	parentId: string | null
	position: number
	isExpanded: boolean
	createdAt?: Date
	updatedAt?: Date
	playlistCount?: number
	folderCount?: number
}

export type LibraryItemBase =
	| LibraryTrackItem
	| LibraryCategoryItem
	| LibraryArtistItem
	| LibraryAlbumItem
	| LibraryRootItem
	| LibraryFolderItem

export function parseSpotifyItem(
	item: any,
	type?: string,
): LibraryItemBase | null {
	if (!item || Object.keys(item).length === 0) return null
	const detectedType = (
		type ?? item.type ?? (item.icons ? 'category' : undefined)
	)?.toLowerCase()

	switch (detectedType) {
		case 'playlist':
			return {
				id: item.id,
				userId: item.userId,
				type: item.type ?? 'playlist',
				href: `/playlists/${item.id}`,
				image: item.image ?? item.images?.[0]?.url ?? undefined,
				title: item.name ?? item.title,
				isLiked: item.isLiked,
				parentId: item.parentId,
				position: item.position,
				trackCount: item.trackCount ?? item.tracks?.items?.length ?? 0,
				source: item.source ?? 'external',
				isPinned: item.isPinned ?? false,
				createdAt: item.createdAt,
				updatedAt: item.updatedAt,
				subtitles: [
					{
						text: `Playlist • ${(item.trackCount ?? item.tracks.total > 1)
							? `${item.trackCount ?? item.tracks.total} songs`
							: `${item.trackCount ?? item.tracks.total} song`
							}`,
					},
				],
			}
		case 'single':
		case 'compilation':
		case 'album':
			return {
				id: item.id,
				type: 'album',
				href: `/albums/${item.id}`,
				image: item.images?.[0]?.url ?? undefined,
				color: item.color,
				title: item.name,
				titleHref: `/albums/${item.id}`,
				subtitles:
					item.artists?.map((a: any) => ({
						text: a.name,
						href: `/artists/${a.id}`,
					})) || [],
			}
		case 'folder':
			const playlistCount = item.playlistCount ?? 0
			const folderCount = item.folderCount ?? 0
			const totalCount = playlistCount + folderCount
			
			let subtitleText = 'Empty folder'
			if (totalCount > 0) {
				const parts: string[] = []
				if (folderCount > 0) {
					parts.push(`${folderCount} ${folderCount === 1 ? 'folder' : 'folders'}`)
				}
				if (playlistCount > 0) {
					parts.push(`${playlistCount} ${playlistCount === 1 ? 'playlist' : 'playlists'}`)
				}
				subtitleText = parts.join(', ')
			}
			
			return {
				id: item.id,
				type: 'folder',
				userId: item.userId,
				href: `#`,
				image: item.image ?? undefined,
				title: item.name,
				parentId: item.parentId ?? null,
				position: item.position,
				isExpanded: item.isExpanded === 1,
				playlistCount,
				folderCount,
				createdAt: item.createdAt,
				updatedAt: item.updatedAt,
				subtitles: [
					{
						text: subtitleText,
					},
				],
			}

		case 'artist':
			return {
				id: item.id,
				type: 'artist',
				href: `/artists/${item.id}`,
				image: item.images?.[0]?.url ?? undefined,
				title: item.name,
				subtitles: [{ text: 'Artist' }],
				followedAt: item.followedAt ?? null,
			}

		case 'category':
			return {
				id: item.id,
				type: 'category',
				href: `/categories/${item.id}`,
				image: item.icons?.[0]?.url ?? undefined,
				title: item.name,
				subtitles: [{ text: item.name }],
			}

		case 'track':
			return {
				id: item.id,
				type: 'track',
				href: `/tracks/${item.id}`,
				image:
					item.album?.images?.[0]?.url ??
					item.images?.[0]?.url ??
					item.image ??
					undefined,
				title: item.name ?? item.title,
				titleHref: `/tracks/${item.id}`,
				likedAt: item.likedAt ?? undefined,
				subtitles:
					item.artists?.map((a: any) => ({
						text: a.name,
						href: `/artists/${a.id}`,
					})) ??
					(item.subtitles || []),
			} as LibraryTrackItem

		default:
			console.log({ type, item })
			throw new Error(`Unknown Spotify item type: ${detectedType}`)
	}
}

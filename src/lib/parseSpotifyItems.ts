// Normalise spotify data for BrowseCards
export interface LibraryBase {
	id: string
	href: string
	image?: string
	title: string
	subtitles: {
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
}
export interface LibraryArtistItem extends LibraryBase {
	type: 'artist'
	followedAt?: Date
}

export interface LibraryRootItem extends LibraryBase {
	type: 'playlist' | 'folder'
	isLiked: number
	parentId: string
	position: number
	createdAt?: Date
}

export type LibraryItemBase =
	| LibraryTrackItem
	| LibraryCategoryItem
	| LibraryArtistItem
	| LibraryAlbumItem
	| LibraryRootItem

export function parseSpotifyItem(
	item: any,
	type?: string
): LibraryItemBase | null {
	if (!item || Object.keys(item).length === 0) return null
	const detectedType =
		type ?? item.type ?? (item.icons ? 'category' : undefined)

	switch (detectedType) {
		case 'album':
			return {
				id: item.id,
				type: 'album',
				href: `/albums/${item.id}`,
				image: item.images?.[0]?.url ?? undefined,
				title: item.name,
				titleHref: `/albums/${item.id}`,
				subtitles:
					item.artists?.map((a: any) => ({
						text: a.name,
						href: `/artists/${a.id}`,
					})) || [],
			}

		case 'playlist':
			return {
				id: item.id,
				type: item.type ?? 'playlist',
				href: `/playlists/${item.id}`,
				image: item.image ?? undefined,
				title: item.name,
				isLiked: item.isLiked,
				parentId: item.parentId,
				position: item.position,
				createdAt: item.createdAt,
				subtitles: [
					{
						text: `Playlist • ${
							item.totalTracks > 1
								? `${item.totalTracks} songs`
								: `${item.totalTracks} song`
						}`,
					},
				],
			}
		case 'folder':
			return {
				id: item.id,
				type: item.type ?? 'folder',
				href: `/playlists/${item.id}`,
				image: item.image ?? undefined,
				title: item.name,
				parentId: item.parentId,
				position: item.position,
				createdAt: item.createdAt,
				subtitles: [
					{
						text: `Playlist • ${
							item.totalTracks > 1
								? `${item.totalTracks} songs`
								: `${item.totalTracks} song`
						}`,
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
					item.album?.images?.[0]?.url ?? item.images?.[0]?.url ?? undefined,
				title: item.name,
				titleHref: item.href,
				likedAt: item.likedAt ?? undefined,
				subtitles:
					item.artists?.map((a: any) => ({
						text: a.name,
						href: `/artists/${a.id}`,
					})) || [],
			} as LibraryTrackItem

		default:
			console.log({ type, item })
			throw new Error(`Unknown Spotify item type: ${detectedType}`)
	}
}

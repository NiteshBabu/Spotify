// Normalise spotify data for BrowseCards

import { IEntityType } from '@/interfaces/spotify'

export type LibraryRootItemType = 'playlist' | 'folder'

export type LibraryItemBase =
	| {
			id: string
			type: Exclude<IEntityType, LibraryRootItemType>
			href: string
			image?: string
			title: string
			titleHref?: string
			createdAt?: Date
			subtitles: {
				text: string
				href?: string
			}[]
	  }
	| {
			id: string
			type: LibraryRootItemType
			href: string
			image?: string
			title: string
			parentId: string
			position: number
			createdAt?: Date
			subtitles: {
				text: string
				href?: string
			}[]
	  }

export function parseSpotifyItem(
	item: any,
	type?: string
): LibraryItemBase | null {
	if (!item) return null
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
				subtitles:
					item.artists?.map((a: any) => ({
						text: a.name,
						href: `/artists/${a.id}`,
					})) || [],
			}

		default:
			console.log(detectedType)
			throw new Error(`Unknown Spotify item type: ${detectedType}`)
	}
}

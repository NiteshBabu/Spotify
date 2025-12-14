// Normalise spotify data for BrowseCards
export function parseSpotifyItem(item: any, type?: string) {
	const detectedType =
		type ?? item.type ?? (item.icons ? 'category' : undefined)

	switch (detectedType) {
		case 'album':
			return {
				id: item.id,
				type: 'album',
				href: `/albums/${item.id}`,
				image: item.images?.[0]?.url,
				title: item.name,
				subtitle: item.artists?.map((a: any) => a.name).join(', ') || '',
			}

		case 'playlist':
			return {
				id: item.id,
				type: 'playlist',
				href: `/playlists/${item.id}`,
				image: item.images?.[0]?.url,
				title: item.name,
				subtitle: item.owner?.display_name || 'Playlist',
			}

		case 'artist':
			return {
				id: item.id,
				type: 'artist',
				href: `/artists/${item.id}`,
				image: item.images?.[0]?.url,
				title: item.name,
				subtitle: 'Artist',
			}

		case 'category':
			return {
				id: item.id,
				type: 'category',
				href: `/categories/${item.id}`,
				image: item.icons?.[0]?.url,
				title: item.name,
				subtitle: item.name,
			}

		case 'track':
			return {
				id: item.id,
				type: 'track',
				href: `/tracks/${item.id}`,
				image: item.album?.images?.[0]?.url ?? item.images?.[0]?.url ?? null,
				title: item.name,
				subtitle: item.artists?.map((a: any) => a.name).join(', '),
			}

		default:
			console.log(detectedType)
			throw new Error(`Unknown Spotify item type: ${detectedType}`)
	}
}

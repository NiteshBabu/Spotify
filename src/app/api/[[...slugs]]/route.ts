import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { getCurrentProvider } from '@/lib/providers/config'
import { getAdapter, musicExternalFetch, musicFetch } from '@/lib/providers/music.server'
import { getClientIdentifier, rateLimiters } from '@/lib/rateLimit'
import { extractColorFromImageUrl } from '@/lib/utils.server'
import { Elysia } from 'elysia'

// Backward compatibility aliases
const spotifyFetch = musicFetch
const spotifyExternalFetch = musicExternalFetch

const POP_ID = '0JQ5DAqbMKFAEu5QlAkwvU'
const CHILL_ID = '0JQ5DAqbMKFFtlLYUHv8bT'
const WORKOUT_ID = '0JQ5DAqbMKFDXXwE9BDJAr'
const FOCUS_ID = '0JQ5DAqbMKFE0gY5aqcxVT'

export const spotifyRoutes = new Elysia({ prefix: '/api/spotify' })

	.get('/homepage', async () => {
		const newReleases = await spotifyFetch('browse/new-releases?market=US')
		const featured = await spotifyFetch('browse/featured-playlists?market=US')
		const categories = await spotifyFetch('browse/categories?market=US')

		const pop = await spotifyFetch(
			`browse/categories/${POP_ID}/playlists?market=US`,
		)
		const chill = await spotifyFetch(
			`browse/categories/${CHILL_ID}/playlists?market=US`,
		)
		const workout = await spotifyFetch(
			`browse/categories/${WORKOUT_ID}/playlists?market=US`,
		)
		const focus = await spotifyFetch(
			`browse/categories/${FOCUS_ID}/playlists?market=US`,
		)

		const topHits = await spotifyFetch('playlists/37i9dQZF1DXcBWIGoYBM5M')

		const trendingAlbums = [
			...new Map(
				topHits.tracks.items
					.map((x: { track: ITrack }) => x.track?.album)
					.filter(Boolean)
					.map((album: IAlbum) => [album.id, album]),
			).values(),
		]

		const popularArtists = [
			...new Map(
				topHits.tracks.items
					.flatMap((x: { track: ITrack }) => x.track?.artists ?? [])
					.map((a: IArtist) => [a.id, a]),
			).values(),
		]

		return {
			newReleases: newReleases.albums.items,
			featured: featured.playlists.items,
			categories: categories.categories.items,
			pop: pop.playlists.items,
			chill: chill.playlists.items,
			workout: workout.playlists,
			focus: focus.playlists.items,
			trendingAlbums,
			popularArtists,
		}
	})

	// New Releases
	.get('/new-releases', async () => {
		const data = await spotifyFetch('browse/new-releases?market=US&limit=8')
		const imageColors = await Promise.all(
			data.albums.items.map((item: IAlbum) =>
				extractColorFromImageUrl(item.images?.[0].url),
			),
		)
		return data.albums.items.map((item: IAlbum, index: number) => ({
			...item,
			color: imageColors[index],
		}))
	})

	// Featured playlists
	.get('/featured', async () => {
		const data = await spotifyFetch('browse/featured-playlists?market=US')
		return data.playlists.items
	})

	// All Categories
	.get('/categories', async () => {
		const data = await spotifyFetch('browse/categories?market=US&limit=50')
		return data.categories.items
	})

	// Category playlists
	.get('/category/:id/playlists', async ({ params }) => {
		const data = await spotifyFetch(
			`browse/categories/${params.id}/playlists?market=US`,
		)
		return data.playlists.items
	})

	// Playlist detail
	.get('/playlist/:id', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			return await spotifyFetch(`playlists/${params.id}`)
		} else {
			// RapidAPI returns Spotify-compatible format for playlists
			return await musicFetch(`playlist?id=${params.id}`)
		}
	})
	.get('/playlists', async ({ query }) => {
		return await spotifyFetch(`playlists?id=${query.ids}`)
	})

	// Album detail
	.get('/albums/:id', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			return await spotifyFetch(`albums/${params.id}?market=US`)
		} else {
			// RapidAPI uses albums?ids= endpoint which returns { albums: [...] }
			const response: any = await musicFetch(`albums?ids=${params.id}`)
			
			// Extract the first album from the albums array
			if (response && response.albums && Array.isArray(response.albums) && response.albums.length > 0) {
				return response.albums[0]
			}
			
			throw new Error('Album not found')
		}
	})
	// Track detail
	.get('/tracks/:id', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			const track = await spotifyFetch(`tracks/${params.id}?market=US`)
			return {
				...track,
			}
		} else {
			// For RapidAPI, we'll use search to get track details
			// This is a workaround since there's no direct track endpoint
			const rawData = await musicFetch(`search?q=${params.id}&type=multi&limit=1`)
			const adapter = getAdapter()
			const transformed = adapter.transformSearchResults(rawData)
			
			// Return first track from search or fetch from album if we have the track
			if (transformed.tracks?.items?.[0]) {
				return transformed.tracks.items[0]
			}
			throw new Error('Track not found')
		}
	})
	// Tracks detail
	.get('/tracks', async ({ query }) => {
		const { ids } = query
		return await spotifyFetch(`tracks?ids=${ids}`)
	})
	.get('/artists/:id', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			return await spotifyFetch(`artists/${params.id}?market=US`)
		} else {
			const rawData = await musicFetch(`artist_overview?id=${params.id}`)
			const adapter = getAdapter()
			return adapter.transformArtist(rawData.data.artist)
		}
	})
	.get('/artists/:id/albums', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			return await spotifyFetch(
				`artists/${params.id}/albums?include_groups=album,single&limit=50&market=US`,
			)
		} else {
			// Use dedicated Artist_albums and Artist_singles endpoints for RapidAPI
			const [albumsData, singlesData] = await Promise.all([
				musicFetch(`artist_albums?id=${params.id}&limit=50&offset=0`),
				musicFetch(`artist_singles?id=${params.id}&limit=50&offset=0`)
			])
			const adapter = getAdapter()
			
			// Extract albums from the response
			// Structure: data.artist.discography.albums.items[].releases.items[]
			const albumItems = albumsData.data?.artist?.discography?.albums?.items || []
			const albums = albumItems.flatMap((item: any) => 
				(item.releases?.items || []).map((release: any) => adapter.transformAlbum(release))
			)
			
			// Extract singles
			const singleItems = singlesData.data?.artist?.discography?.singles?.items || []
			const singles = singleItems.flatMap((item: any) => 
				(item.releases?.items || []).map((release: any) => adapter.transformAlbum(release))
			)
			
			return {
				items: [...albums, ...singles]
			}
		}
	})
	.get('/artists/:id/top-tracks', async ({ params }) => {
		const provider = getCurrentProvider()
		
		if (provider === 'spotify') {
			return await spotifyFetch(`artists/${params.id}/top-tracks?market=US`)
		} else {
			// RapidAPI uses artist_top_tracks endpoint (returns Spotify format)
			const rawData = await musicFetch(`artist_top_tracks?id=${params.id}&market=US`)
			return rawData
		}
	})
	.get('/artists', async ({ query }) => {
		const { ids } = query
		return await spotifyFetch(`artists?ids=${ids}`)
	})
	.get('/image', async ({ query }) => {
		const imageUrl = query.url

		if (!imageUrl) {
			return Error('Missing ?url=')
		}
		console.log({ imageUrl })
		try {
			const res = await fetch(imageUrl)

			if (!res.ok) return new Error('Failed to fetch image')

			const arrayBuffer = await res.arrayBuffer()

			return new Response(arrayBuffer, {
				headers: {
					'Content-Type': res.headers.get('Content-Type') ?? 'image/jpeg',
					'Access-Control-Allow-Origin': '*',
					'Cache-Control': 'public, max-age=3600',
				},
			})
		} catch (err) {
			console.error('Image Proxy Error:', err)
			return new Error('Server error')
		}
	})
	.get('/search', async ({ query, request }) => {
		try {
			const { q } = query
			const provider = getCurrentProvider()
			
			if (provider === 'spotify') {
				// Spotify API format
				return await spotifyFetch(
					`search?${new URLSearchParams({
						q,
						type: 'track,artist,album,playlist',
						limit: '30',
						market: 'US'
					}).toString()}`,
				)
			} else {
				// RapidAPI format
				const rawData = await musicFetch(
					`search?${new URLSearchParams({
						q,
						type: 'multi',
						limit: '30',
					}).toString()}`,
				)
				
				// Transform using adapter
				const adapter = getAdapter()
				return adapter.transformSearchResults(rawData)
			}
		} catch (error) {
			console.error('Search error:', error)
			throw error
		}
	})

const spotifyExternalRoutes = new Elysia({
	prefix: 'api/spotify/external',
})
	.get('/artist-overview', async ({ query }: any) => {
		const { id } = query
		return await spotifyExternalFetch(`artist_overview?id=${id}`)
	})
	.get('/seed-to-playlist', async ({ query }: any) => {
		const { uri } = query
		return await spotifyExternalFetch(`seed_to_playlist?uri=spotify:${uri}`)
	})

const spotify = new Elysia().use([spotifyRoutes, spotifyExternalRoutes])

// Wrap with rate limiting
export const GET = async (request: Request) => {
	const identifier = getClientIdentifier(request)
	const result = rateLimiters.standard.check(identifier)

	if (!result.success) {
		return Response.json(
			{
				error: 'Rate limit exceeded',
				message: `Too many requests. Please try again in ${Math.ceil((result.reset * 1000 - Date.now()) / 1000)} seconds.`,
			},
			{
				status: 429,
				headers: {
					'X-RateLimit-Limit': result.limit.toString(),
					'X-RateLimit-Remaining': result.remaining.toString(),
					'X-RateLimit-Reset': result.reset.toString(),
					'Retry-After': Math.ceil(
						(result.reset * 1000 - Date.now()) / 1000,
					).toString(),
				},
			},
		)
	}

	const response = await spotify.fetch(request)

	const headers = new Headers(response.headers)
	headers.set('X-RateLimit-Limit', result.limit.toString())
	headers.set('X-RateLimit-Remaining', result.remaining.toString())
	headers.set('X-RateLimit-Reset', result.reset.toString())

	return new Response(response.body, {
		status: response.status,
		statusText: response.statusText,
		headers,
	})
}



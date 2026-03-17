import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { musicExternalFetch as spotifyExternalFetch, musicFetch as spotifyFetch } from '@/lib/music.server'
import { getClientIdentifier, rateLimiters } from '@/lib/rateLimit'
import { extractColorFromImageUrl } from '@/lib/utils.server'
import { Elysia } from 'elysia'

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
		return await spotifyFetch(`playlists/${params.id}`)
	})
	.get('/playlists', async ({ query }) => {
		return await spotifyFetch(`playlists?id=${query.ids}`)
	})

	// Album detail
	.get('/albums/:id', async ({ params }) => {
		return await spotifyFetch(`albums/${params.id}?market=US`)
	})
	// Track detail
	.get('/tracks/:id', async ({ params }) => {
		const track = await spotifyFetch(`tracks/${params.id}?market=US`)
		return {
			...track,
		}
	})
	// Tracks detail
	.get('/tracks', async ({ query }) => {
		const { ids } = query
		return await spotifyFetch(`tracks?ids=${ids}`)
	})
	.get('/artists/:id', async ({ params }) => {
		return await spotifyFetch(`artists/${params.id}?market=US`)
	})
	.get('/artists/:id/albums', async ({ params }) => {
		return await spotifyFetch(
			`artists/${params.id}/albums?include_groups=album,single&limit=50&market=US`,
		)
	})
	.get('/artists/:id/top-tracks', async ({ params }) => {
		return await spotifyFetch(`artists/${params.id}/top-tracks?market=US`)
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
		const { q } = query
		return await spotifyFetch(
			`search?${new URLSearchParams({
				q,
				type: 'track,artist,album,playlist',
				limit: '30',
				market: 'US'
			}).toString()}`,
		)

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



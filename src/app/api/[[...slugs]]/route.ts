import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyFetch } from '@/lib/spotify.server'
import { Elysia } from 'elysia'

const POP_ID = '0JQ5DAqbMKFAEu5QlAkwvU'
const CHILL_ID = '0JQ5DAqbMKFFtlLYUHv8bT'
const WORKOUT_ID = '0JQ5DAqbMKFDXXwE9BDJAr'
const FOCUS_ID = '0JQ5DAqbMKFE0gY5aqcxVT'

export const spotifyRoutes = new Elysia({ prefix: '/api/spotify' })

	// Homepage aggregator
	.get('/homepage', async () => {
		const newReleases = await spotifyFetch('browse/new-releases?market=US')
		const featured = await spotifyFetch('browse/featured-playlists?market=US')
		const categories = await spotifyFetch('browse/categories?market=US')

		const pop = await spotifyFetch(
			`browse/categories/${POP_ID}/playlists?market=US`
		)
		const chill = await spotifyFetch(
			`browse/categories/${CHILL_ID}/playlists?market=US`
		)
		const workout = await spotifyFetch(
			`browse/categories/${WORKOUT_ID}/playlists?market=US`
		)
		const focus = await spotifyFetch(
			`browse/categories/${FOCUS_ID}/playlists?market=US`
		)

		const topHits = await spotifyFetch('playlists/37i9dQZF1DXcBWIGoYBM5M')

		const trendingAlbums = [
			...new Map(
				topHits.tracks.items
					.map((x) => x.track?.album)
					.filter(Boolean)
					.map((album) => [album.id, album])
			).values(),
		]

		const popularArtists = [
			...new Map(
				topHits.tracks.items
					.flatMap((x) => x.track?.artists ?? [])
					.map((a) => [a.id, a])
			).values(),
		]

		return {
			newReleases: newReleases.albums.items.map((a) =>
				parseSpotifyItem(a, 'album')
			),
			featured: featured.playlists.items.map((p) =>
				parseSpotifyItem(p, 'playlist')
			),
			categories: categories.categories.items.map((c) =>
				parseSpotifyItem(c, 'category')
			),
			pop: pop.playlists.items.map((p) => parseSpotifyItem(p, 'playlist')),
			chill: chill.playlists.items.map((p) => parseSpotifyItem(p, 'playlist')),
			workout: workout.playlists.items.map((p) =>
				parseSpotifyItem(p, 'playlist')
			),
			focus: focus.playlists.items.map((p) => parseSpotifyItem(p, 'playlist')),
			trendingAlbums: trendingAlbums.map((a) => parseSpotifyItem(a, 'album')),
			popularArtists: popularArtists.map((a) => parseSpotifyItem(a, 'artist')),
		}
	})

	// New Releases
	.get('/new-releases', async () => {
		const data = await spotifyFetch('browse/new-releases?market=US')
		return data.albums.items.map((a) => parseSpotifyItem(a, 'album'))
	})

	// Featured playlists
	.get('/featured', async () => {
		const data = await spotifyFetch('browse/featured-playlists?market=US')
		return data.playlists.items.map((p) => parseSpotifyItem(p, 'playlist'))
	})

	// All Categories
	.get('/categories', async () => {
		const data = await spotifyFetch('browse/categories?market=US&limit=50')
		return data.categories.items.map((c) => parseSpotifyItem(c, 'category'))
	})

	// Category playlists
	.get('/category/:id/playlists', async ({ params }) => {
		const data = await spotifyFetch(
			`browse/categories/${params.id}/playlists?market=US`
		)
		return data.playlists.items.map((p) => parseSpotifyItem(p, 'playlist'))
	})

	// Playlist detail
	.get('/playlist/:id', async ({ params }) => {
		return await spotifyFetch(`playlists/${params.id}`)
	})

	// Album detail
	.get('/album/:id', async ({ params }) => {
		return await spotifyFetch(`albums/${params.id}?market=US`)
	})

	// Track detail
	.get('/track/:id', async ({ params }) => {
		return await spotifyFetch(`tracks/${params.id}?market=US`)
	})

const spotify = new Elysia().use(spotifyRoutes)

export const GET = spotify.fetch

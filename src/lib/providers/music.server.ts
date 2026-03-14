/**
 * Music Provider Server
 * 
 * Server-side music API client with provider abstraction.
 * Automatically routes requests to the configured provider.
 */

import { LRUCache } from 'lru-cache'
import { IMusicProviderAdapter } from './adapter.types'
import { getCurrentProvider, PROVIDER_CONFIG } from './config'
import { spotifyAdapter } from './spotify.adapter'
import { thirdPartyAdapter } from './thirdparty.adapter'

// Global cache for API responses
const globalCache = new LRUCache<string, any>({
	max: 1000,
	ttl: 60000 * 60, // 60 mins
})

// Token cache (Spotify specific)
const tokenCache = new LRUCache<string, { token: string; expires: number }>({
	max: 1,
})

/**
 * Get the appropriate adapter for the current provider
 */
function getAdapter(): IMusicProviderAdapter {
	const provider = getCurrentProvider()
	return provider === 'spotify' ? spotifyAdapter : thirdPartyAdapter
}

/**
 * Base64 encode helper
 */
function base64Encode(str: string) {
	if (typeof Buffer !== 'undefined') {
		return Buffer.from(str).toString('base64')
	}
	return btoa(str)
}

/**
 * Fetch Spotify App Token (Spotify provider only)
 */
async function fetchSpotifyAppToken(): Promise<string> {
	const cached = tokenCache.get('t')
	const now = Date.now()

	if (cached && cached.expires - now > 5000) {
		return cached.token
	}

	const config = PROVIDER_CONFIG.spotify
	const resp = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: {
			Authorization: `Basic ${base64Encode(`${config.clientId}:${config.clientSecret}`)}`,
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: new URLSearchParams({ grant_type: 'client_credentials' }),
	})

	if (!resp.ok) {
		throw new Error(`Spotify token error: ${resp.statusText}`)
	}

	const j = await resp.json()
	const token = j.access_token
	const expires = now + (j.expires_in ?? 3600) * 1000

	tokenCache.set('t', { token, expires })
	return token
}

/**
 * Fetch from Spotify API
 */
async function fetchFromSpotify<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const key = `spotify:${path}`
	const cached = globalCache.get(key)
	if (cached) {
		console.log('✅ Cache Hit:', path)
		return cached
	}

	const token = await fetchSpotifyAppToken()
	// Handle full URLs and remove leading slash for relative paths
	const cleanPath = path.startsWith('/') ? path.slice(1) : path
	const url = path.startsWith('http')
		? path
		: `https://api.spotify.com/v1/${cleanPath}`

	console.log('🎵 Spotify API:', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			Authorization: `Bearer ${token}`,
		},
	})

	if (!res.ok) {
		const text = await res.text()
		throw new Error(`Spotify fetch failed: ${res.status} → ${text}`)
	}

	const data = await res.json()
	globalCache.set(key, data)
	return data
}

/**
 * Fetch from Spotify External API (RapidAPI)
 */
async function fetchFromSpotifyExternal<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const key = `spotify-external:${path}`
	const cached = globalCache.get(key)
	if (cached) {
		console.log('✅ Cache Hit:', path)
		return cached
	}

	const config = PROVIDER_CONFIG.spotify
	const url = `https://spotify81.p.rapidapi.com/${path}`

	console.log('🎵 Spotify External API:', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			'X-RapidAPI-Key': config.externalApiKey,
		},
	})

	if (!res.ok) {
		const text = await res.text()
		throw new Error(`Spotify external fetch failed: ${res.status} → ${text}`)
	}

	const data = await res.json()
	globalCache.set(key, data)
	return data
}

/**
 * Translate Spotify API paths to RapidAPI paths
 */
function translatePathForRapidAPI(path: string): string {
	// Remove leading slash if present
	const cleanPath = path.startsWith('/') ? path.slice(1) : path
	
	// Handle different path patterns
	// tracks/id -> tracks?ids=id
	const trackMatch = cleanPath.match(/^tracks\/([^/?]+)(\?.*)?$/)
	if (trackMatch) {
		const id = trackMatch[1]
		const queryString = trackMatch[2] || ''
		return `tracks?ids=${id}${queryString}`
	}
	
	// albums/id -> albums?ids=id
	const albumMatch = cleanPath.match(/^albums\/([^/?]+)(\?.*)?$/)
	if (albumMatch) {
		const id = albumMatch[1]
		const queryString = albumMatch[2] || ''
		return `albums?ids=${id}${queryString}`
	}
	
	// artists/id -> artist_overview?id=id
	const artistMatch = cleanPath.match(/^artists\/([^/?]+)(\?.*)?$/)
	if (artistMatch) {
		const id = artistMatch[1]
		return `artist_overview?id=${id}`
	}
	
	// artists/id/top-tracks -> artist_overview?id=id (top tracks are included in overview)
	const artistTopTracksMatch = cleanPath.match(/^artists\/([^/?]+)\/top-tracks(\?.*)?$/)
	if (artistTopTracksMatch) {
		const id = artistTopTracksMatch[1]
		return `artist_overview?id=${id}`
	}
	
	// artists/id/albums -> artist_albums?id=id
	const artistAlbumsMatch = cleanPath.match(/^artists\/([^/?]+)\/albums(\?.*)?$/)
	if (artistAlbumsMatch) {
		const id = artistAlbumsMatch[1]
		const queryParams = artistAlbumsMatch[2] || ''
		return `artist_albums?id=${id}${queryParams}`
	}
	
	// Handle direct artist_singles and artist_albums calls (no translation needed)
	if (cleanPath.startsWith('artist_singles') || cleanPath.startsWith('artist_albums')) {
		return cleanPath
	}
	
	// playlists/id -> playlist?id=id
	const playlistMatch = cleanPath.match(/^playlists\/([^/?]+)(\?.*)?$/)
	if (playlistMatch) {
		const id = playlistMatch[1]
		return `playlist?id=${id}`
	}
	
	// For other paths, return as-is
	return cleanPath
}

/**
 * Fetch from Third-Party API (RapidAPI Spotify)
 */
async function fetchFromThirdParty<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	// Translate Spotify API paths to RapidAPI paths
	const translatedPath = translatePathForRapidAPI(path)
	const key = `thirdparty:${translatedPath}`
	const cached = globalCache.get(key)
	if (cached) {
		console.log('✅ Cache Hit:', translatedPath)
		return cached
	}

	const config = PROVIDER_CONFIG.thirdparty
	
	// RapidAPI Spotify endpoints
	const baseUrl = 'https://spotify81.p.rapidapi.com'
	const url = `${baseUrl}/${translatedPath}`

	console.log('🎵 Third Party API (RapidAPI):', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			'x-rapidapi-key': config.apiKey,
			'x-rapidapi-host': 'spotify81.p.rapidapi.com',
		},
	})

	if (!res.ok) {
		const text = await res.text()
		throw new Error(`Third party fetch failed: ${res.status} → ${text}`)
	}

	const data = await res.json()
	
	// Handle response transformation based on endpoint
	let transformed = data
	const adapter = getAdapter()
	
	// Check if original path was for top-tracks
	const isTopTracks = path.includes('/top-tracks')
	
	// tracks?ids= returns { tracks: [...] } - extract single track for single ID
	if (translatedPath.startsWith('tracks?ids=')) {
		// If single ID, extract the first track from the array
		if (data.tracks && Array.isArray(data.tracks) && data.tracks.length === 1) {
			transformed = data.tracks[0]
		} else {
			transformed = data
		}
	}
	// albums?ids= returns { albums: [...] } - extract single album for single ID
	else if (translatedPath.startsWith('albums?ids=')) {
		// If single ID, extract the first album from the array
		if (data.albums && Array.isArray(data.albums) && data.albums.length === 1) {
			transformed = data.albums[0]
		} else {
			transformed = data
		}
	}
	// artist_albums returns { data: { artist: { discography: { albums, singles } } } }
	else if (translatedPath.startsWith('artist_albums')) {
		const artist = data.data?.artist
		const albums = artist?.discography?.albums?.items || []
		const singles = artist?.discography?.singles?.items || []
		transformed = {
			items: [...albums, ...singles].map((item: any) => 
				adapter.transformAlbum(item.releases?.items?.[0] || item)
			)
		}
	}
	// artist_overview returns { data: { artist: {...} } }
	// Can be used for artist details OR top tracks (top tracks are nested in overview)
	else if (translatedPath.startsWith('artist_overview')) {
		const artist = data.data?.artist
		
		// If original request was for top-tracks, extract them from overview
		if (isTopTracks) {
			const topTracks = artist?.discography?.topTracks?.items || []
			transformed = {
				tracks: topTracks.map((item: any) => adapter.transformTrack(item.track || item))
			}
		} else {
			// Otherwise return the artist info
			transformed = adapter.transformArtist(artist || data)
		}
	}
	
	globalCache.set(key, transformed)
	return transformed
}

/**
 * Unified music fetch - automatically uses the configured provider
 */
export async function musicFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const provider = getCurrentProvider()
	
	if (provider === 'spotify') {
		return fetchFromSpotify<T>(path, opts)
	} else {
		return fetchFromThirdParty<T>(path, opts)
	}
}

/**
 * Fetch external provider data (Spotify RapidAPI or third-party equivalent)
 */
export async function musicExternalFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const provider = getCurrentProvider()
	
	if (provider === 'spotify') {
		return fetchFromSpotifyExternal<T>(path, opts)
	} else {
		// Third-party might have their own external endpoints
		return fetchFromThirdParty<T>(path, opts)
	}
}

/**
 * Get the current adapter
 */
export { getAdapter }

// Export backward compatibility aliases (keep existing imports working)
export const spotifyFetch = musicFetch
export const spotifyExternalFetch = musicExternalFetch

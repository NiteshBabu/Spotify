import { LRUCache } from 'lru-cache'

const clientId = process.env.SPOTIFY_CLIENT_ID!
const clientSecret = process.env.SPOTIFY_CLIENT_SECRET!
const spotifyExternalKey = process.env.SPOTIFY_EXTERNAL_API_KEY!

const globalCache = new LRUCache<string, any>({
	max: 1000,
	ttl: 60000 * 60, // 60 mins, will update this later
})

// Cache only 1 token
const tokenCache = new LRUCache<string, { token: string; expires: number }>({
	max: 1,
})

function base64Encode(str: string) {
	if (typeof Buffer !== 'undefined') {
		return Buffer.from(str).toString('base64')
	}
	return btoa(str)
}

async function fetchAppToken(): Promise<string> {
	const cached = tokenCache.get('t')
	const now = Date.now()

	if (cached && cached.expires - now > 5000) {
		return cached.token
	}

	const resp = await fetch('https://accounts.spotify.com/api/token', {
		method: 'POST',
		headers: {
			Authorization: `Basic ${base64Encode(`${clientId}:${clientSecret}`)}`,
			'Content-Type': 'application/x-www-form-urlencoded',
		},
		body: new URLSearchParams({ grant_type: 'client_credentials' }),
	})

	if (!resp.ok) {
		throw new Error(`Spotify token error: ${resp.statusText}`)
	}

	const j = await resp.json()

	const token = j.access_token

	console.log({ token })
	const expires = now + (j.expires_in ?? 3600) * 1000

	tokenCache.set('t', { token, expires })
	return token
}

export async function spotifyFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const key = `spotify:${path}`
	const cached = globalCache.get(key)
	if (cached) {
		console.log('XXXXXXXXXXXXXX Cache Hit XXXXXXXXXXXXXXX')
		return cached
	}

	const token = await fetchAppToken()

	const url = path.startsWith('http')
		? path
		: `https://api.spotify.com/v1/${path}`
	console.log('🚀 ~ spotifyFetch ~ url:', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			Authorization: `Bearer ${token}`,
		},
	})

	if (!res.ok) {
		const text = await res.text()
		throw new Error(`Spotify fetch failed: ${res.status} →  ${text}`)
	}

	globalCache.set(key, res.clone().json())

	return res.json()
}

export async function spotifyExternalFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const key = `spotify-external:${path}`
	const cached = globalCache.get(key)
	if (cached) {
		console.log('XXXXXXXXXXXXXX Cache Hit XXXXXXXXXXXXXXX')
		return cached
	}

	const url = `https://spotify81.p.rapidapi.com/${path}`
	console.log('🚀 ~ spotifyExternalFetch ~ url:', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			'X-RapidAPI-Key': spotifyExternalKey,
		},
	})

	if (!res.ok) {
		const text = await res.text()
		throw new Error(`Spotify external fetch failed: ${res.status} →  ${text}`)
	}

	globalCache.set(key, res.clone().json())

	return res.json()
}

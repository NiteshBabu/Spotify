import { LRUCache } from 'lru-cache'

const FLASK_API_URL = 'http://localhost:8000'

const globalCache = new LRUCache<string, any>({
	max: 1000,
	ttl: 60000 * 60, // 60 mins
})

/**
 * Transform Spotify API paths to Flask API paths
 */
function transformPath(path: string): string {
	// Remove leading slashes
	let transformed = path.replace(/^\/+/, '')
	
	// Remove 'browse/' prefix if present
	transformed = transformed.replace(/^browse\//, '')
	
	// Transform playlists/{id} to playlist/{id} (singular)
	transformed = transformed.replace(/^playlists\/([^/?]+)/, 'playlist/$1')
	
	// Transform playlist?id={id} to playlist/{id}
	transformed = transformed.replace(/^playlist\?id=([^&]+)/, 'playlist/$1')
	
	// Remove market parameter as Flask handles it internally
	transformed = transformed.replace(/[?&]market=[^&]*&?/g, '')
	
	// Remove other query parameters that Flask doesn't need
	transformed = transformed.replace(/[&?]limit=[^&]*&?/g, '')
	transformed = transformed.replace(/[&?]include_groups=[^&]*&?/g, '')
	
	// Replace category/:id/playlists pattern
	transformed = transformed.replace(/categories\/([^/]+)\/playlists/, 'category/$1/playlists')
	
	// Clean up trailing ? or &
	transformed = transformed.replace(/[?&]$/, '')
	
	return transformed
}

export async function spotifyFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	const key = `flask:${path}`
	const cached = globalCache.get(key)
	if (cached && false) {
		console.log('XXXXXXXXXXXXXX Cache Hit XXXXXXXXXXXXXXX')
		return cached
	}

	const transformedPath = transformPath(path)
	const url = `${FLASK_API_URL}/api/spotify/${transformedPath}`
	console.log('🚀 ~ spotifyFetch ~ original path:', path)
	console.log('🚀 ~ spotifyFetch ~ transformed url:', url)

	const res = await fetch(url, {
		...opts,
		headers: {
			...(opts?.headers ?? {}),
			'Content-Type': 'application/json',
		},
	})

	if (!res.ok) {
		const text = await res.text()
		console.error('🚨 Flask API Error (server):', {
			status: res.status,
			url,
			originalPath: path,
			transformedPath,
			response: text
		})
		throw new Error(`Flask API fetch failed: ${res.status} → ${text}`)
	}

	const data = await res.json()
	globalCache.set(key, data)

	return data
}

export async function spotifyExternalFetch<T = any>(
	path: string,
	opts?: RequestInit
): Promise<T> {
	// External fetch now also goes through Flask API
	return spotifyFetch<T>(path, opts)
}

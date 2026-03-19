import { toast } from 'sonner'

const FLASK_API_URL = 'http://localhost:8000'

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

export async function spotifyClientFetch<T>(
	path: string,
	external = false,
): Promise<T> {
	// Transform path and call Flask API directly from client
	const transformedPath = transformPath(path)
	const url = `${FLASK_API_URL}/api/spotify/${transformedPath}`
	console.log('🚀 ~ spotifyClientFetch ~ original path:', path)
	console.log('🚀 ~ spotifyClientFetch ~ url:', url)
	
	const res = await fetch(url)

	if (!res.ok) {
		if (res.status === 429) {
			const data = await res.json().catch(() => ({}))
			const retryAfter = res.headers.get('Retry-After')
			const message =
				data.message ||
				`Too many requests. Please try again in ${retryAfter || 'a few'} seconds.`

			toast.error('Rate Limit Exceeded', {
				id: 'spotify-rate-limit-error',
				description: message,
				duration: 5000,
			})

			throw new Error('RATE_LIMIT_EXCEEDED')
		}

		// Try to get error details from Flask API
		const errorData = await res.json().catch(() => ({}))
		console.error('🚨 Flask API Error:', {
			status: res.status,
			url,
			originalPath: path,
			transformedPath: transformPath(path),
			errorData
		})

		throw new Error(`Spotify API error: ${res.status} - ${url}`)
	}

	return res.json() as Promise<T>
}

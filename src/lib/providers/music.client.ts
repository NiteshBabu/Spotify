/**
 * Music Provider Client
 * 
 * Client-side music API client with provider abstraction.
 * Routes all requests through the Next.js API routes.
 */

import { toast } from 'sonner'

/**
 * Client-side fetch to music API
 * Routes through Next.js API proxy regardless of provider
 */
export async function musicClientFetch<T>(
	path: string,
	external = false,
): Promise<T> {
	let res
	if (!external) {
		res = await fetch(`/api/spotify${path}`)
	} else {
		res = await fetch(`/api/spotify/external${path}`)
	}

	if (!res.ok) {
		if (res.status === 429) {
			const data = await res.json().catch(() => ({}))
			const retryAfter = res.headers.get('Retry-After')
			const message =
				data.message ||
				`Too many requests. Please try again in ${retryAfter || 'a few'} seconds.`

			toast.error('Rate Limit Exceeded', {
				id: 'music-api-rate-limit-error',
				description: message,
				duration: 5000,
			})

			throw new Error('RATE_LIMIT_EXCEEDED')
		}

		throw new Error(`Music API error: ${res.status}`)
	}

	return res.json() as Promise<T>
}

// Export backward compatibility alias (keep existing imports working)
export const spotifyClientFetch = musicClientFetch

import { toast } from 'sonner'

export async function spotifyClientFetch<T>(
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
				id: 'spotify-rate-limit-error',
				description: message,
				duration: 5000,
			})

			throw new Error('RATE_LIMIT_EXCEEDED')
		}

		throw new Error(`Spotify API error: ${res.status}`)
	}

	return res.json() as Promise<T>
}

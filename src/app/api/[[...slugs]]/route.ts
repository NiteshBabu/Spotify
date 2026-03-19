import { getClientIdentifier, rateLimiters } from '@/lib/rateLimit'

const FLASK_API_URL = 'http://localhost:8000'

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

	try {
		// Extract the path from the request URL
		const url = new URL(request.url)
		const path = url.pathname.replace('/api', '')
		const search = url.search

		// Forward the request to Flask API
		const flaskUrl = `${FLASK_API_URL}/api${path}${search}`
		
		const response = await fetch(flaskUrl, {
			method: 'GET',
			headers: {
				'Content-Type': 'application/json',
			},
		})

		const data = await response.json()

		const headers = new Headers({
			'Content-Type': 'application/json',
			'X-RateLimit-Limit': result.limit.toString(),
			'X-RateLimit-Remaining': result.remaining.toString(),
			'X-RateLimit-Reset': result.reset.toString(),
		})

		return new Response(JSON.stringify(data), {
			status: response.status,
			headers,
		})
	} catch (error) {
		console.error('Flask API proxy error:', error)
		return Response.json(
			{ error: 'Failed to fetch from Flask API' },
			{ status: 500 }
		)
	}
}



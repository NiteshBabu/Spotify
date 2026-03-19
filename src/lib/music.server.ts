/**
 * Unified Music API Abstraction Layer
 * 
 * All music data is now fetched through the Flask API at localhost:8000
 * The Flask API handles routing to the appropriate music provider
 */

import { spotifyExternalFetch, spotifyFetch } from './spotify.server'

/**
 * Universal music fetch function
 * Routes all requests through Flask API
 */
export async function musicFetch<T = any>(
	path: string,
	opts?: RequestInit,
): Promise<T> {
	return spotifyFetch<T>(path, opts)
}

/**
 * External/extended music fetch function
 * Also routes through Flask API
 */
export async function musicExternalFetch<T = any>(
	path: string,
	opts?: RequestInit,
): Promise<T> {
	return spotifyExternalFetch<T>(path, opts)
}

// Re-export for backward compatibility
export { musicExternalFetch as spotifyExternalFetch, musicFetch as spotifyFetch }


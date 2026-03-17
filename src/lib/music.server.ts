/**
 * Unified Music API Abstraction Layer
 * 
 * This module provides a unified interface for music data fetching,
 * automatically routing requests to the configured provider (Spotify or YouTube)
 * based on the MUSIC_API_PROVIDER environment variable.
 * 
 * Usage:
 * - Set MUSIC_API_PROVIDER=spotify to use Spotify API
 * - Set MUSIC_API_PROVIDER=youtube to use YouTube Music API
 */

import { spotifyExternalFetch, spotifyFetch } from './spotify.server'
import { youtubeExternalFetch, youtubeFetch } from './youtube.server'

const MUSIC_PROVIDER = (process.env.MUSIC_API_PROVIDER || 'youtube') as 'spotify' | 'youtube'

console.log(`🎵 Music API Provider: ${MUSIC_PROVIDER}`)

/**
 * Universal music fetch function
 * Automatically routes to the correct provider based on environment configuration
 */
export async function musicFetch<T = any>(
	path: string,
	opts?: RequestInit,
): Promise<T> {
	if (MUSIC_PROVIDER === 'spotify') {
		return spotifyFetch<T>(path, opts)
	} else if (MUSIC_PROVIDER === 'youtube') {
		return youtubeFetch<T>(path, opts)
	}

	throw new Error(`Unsupported music provider: ${MUSIC_PROVIDER}`)
}

/**
 * External/extended music fetch function
 * For features that require additional external APIs
 */
export async function musicExternalFetch<T = any>(
	path: string,
	opts?: RequestInit,
): Promise<T> {
	if (MUSIC_PROVIDER === 'spotify') {
		return spotifyExternalFetch<T>(path, opts)
	} else if (MUSIC_PROVIDER === 'youtube') {
		return youtubeExternalFetch<T>(path, opts)
	}

	throw new Error(`Unsupported music provider: ${MUSIC_PROVIDER}`)
}

/**
 * Get the current music provider
 */
export function getMusicProvider(): 'spotify' | 'youtube' {
	return MUSIC_PROVIDER
}

/**
 * Check if we're using a specific provider
 */
export function isSpotify(): boolean {
	return MUSIC_PROVIDER === 'spotify'
}

export function isYouTube(): boolean {
	return MUSIC_PROVIDER === 'youtube'
}

// Re-export for backward compatibility
export { musicExternalFetch as spotifyExternalFetch, musicFetch as spotifyFetch }


/**
 * Music Provider Configuration
 * 
 * This file manages which music API provider to use.
 * Switch providers by setting MUSIC_API_PROVIDER environment variable.
 */

export type MusicProvider = 'spotify' | 'thirdparty'

/**
 * Get the current music provider from environment
 * Defaults to 'spotify' if not set
 */
export function getCurrentProvider(): MusicProvider {
	const provider = process.env.NEXT_PUBLIC_MUSIC_API_PROVIDER || process.env.MUSIC_API_PROVIDER || 'spotify'
	
	if (provider !== 'spotify' && provider !== 'thirdparty') {
		console.warn(`Invalid MUSIC_API_PROVIDER: ${provider}. Defaulting to spotify.`)
		return 'spotify'
	}
	
	return provider as MusicProvider
}

/**
 * Provider configuration details
 */
export const PROVIDER_CONFIG = {
	spotify: {
		name: 'Spotify',
		clientId: process.env.SPOTIFY_CLIENT_ID!,
		clientSecret: process.env.SPOTIFY_CLIENT_SECRET!,
		externalApiKey: process.env.SPOTIFY_EXTERNAL_API_KEY!,
	},
	thirdparty: {
		name: 'RapidAPI Spotify',
		apiKey: process.env.RAPIDAPI_API_KEY || process.env.THIRDPARTY_API_KEY || '',
		baseUrl: 'https://spotify81.p.rapidapi.com',
	},
} as const

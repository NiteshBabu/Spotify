/**
 * Music Provider Exports
 * 
 * Central export point for the provider abstraction layer
 */

// Configuration
export { PROVIDER_CONFIG, getCurrentProvider, type MusicProvider } from './config'

// Adapter types
export type { IMusicProviderAdapter, SearchResults } from './adapter.types'

// Adapters
export { spotifyAdapter } from './spotify.adapter'
export { thirdPartyAdapter } from './thirdparty.adapter'

// Server-side API clients
export {
    getAdapter, musicExternalFetch, musicFetch, spotifyExternalFetch,
    // Backward compatibility
    spotifyFetch
} from './music.server'

// Client-side API clients
export {
    musicClientFetch,
    // Backward compatibility
    spotifyClientFetch
} from './music.client'


/**
 * Spotify Server (Backward Compatibility Layer)
 * 
 * This file now re-exports from the new provider abstraction layer.
 * Existing imports will continue to work without changes.
 * 
 * All functionality has been moved to: src/lib/providers/music.server.ts
 */

export {
	getAdapter, musicExternalFetch as spotifyExternalFetch, musicFetch as spotifyFetch
} from './providers/music.server';


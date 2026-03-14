/**
 * Spotify Client (Backward Compatibility Layer)
 * 
 * This file now re-exports from the new provider abstraction layer.
 * Existing imports will continue to work without changes.
 * 
 * All functionality has been moved to: src/lib/providers/music.client.ts
 */

export { musicClientFetch as spotifyClientFetch } from './providers/music.client';


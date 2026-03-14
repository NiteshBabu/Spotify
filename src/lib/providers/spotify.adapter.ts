/**
 * Spotify Provider Adapter
 * 
 * Transforms Spotify API responses to our unified interface types.
 * This is a pass-through adapter since our interfaces are already
 * based on Spotify's API structure.
 */

import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ICategory } from '@/interfaces/categories'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { IMusicProviderAdapter, SearchResults } from './adapter.types'

export class SpotifyAdapter implements IMusicProviderAdapter {
	/**
	 * Transform single track - Spotify format matches our interface
	 */
	transformTrack(raw: any): ITrack {
		return raw as ITrack
	}

	/**
	 * Transform multiple tracks
	 */
	transformTracks(raw: any): ITrack[] {
		if (raw?.tracks) {
			return raw.tracks as ITrack[]
		}
		if (Array.isArray(raw)) {
			return raw as ITrack[]
		}
		return []
	}

	/**
	 * Transform single artist - Spotify format matches our interface
	 */
	transformArtist(raw: any): IArtist {
		return raw as IArtist
	}

	/**
	 * Transform multiple artists
	 */
	transformArtists(raw: any): IArtist[] {
		if (raw?.artists) {
			return raw.artists as IArtist[]
		}
		if (Array.isArray(raw)) {
			return raw as IArtist[]
		}
		return []
	}

	/**
	 * Transform single album - Spotify format matches our interface
	 */
	transformAlbum(raw: any): IAlbum {
		return raw as IAlbum
	}

	/**
	 * Transform multiple albums
	 */
	transformAlbums(raw: any): IAlbum[] {
		if (raw?.albums?.items) {
			return raw.albums.items as IAlbum[]
		}
		if (raw?.items) {
			return raw.items as IAlbum[]
		}
		if (Array.isArray(raw)) {
			return raw as IAlbum[]
		}
		return []
	}

	/**
	 * Transform single playlist - Spotify format matches our interface
	 */
	transformPlaylist(raw: any): IPlaylist {
		return raw as IPlaylist
	}

	/**
	 * Transform multiple playlists
	 */
	transformPlaylists(raw: any): IPlaylist[] {
		if (raw?.playlists?.items) {
			return raw.playlists.items as IPlaylist[]
		}
		if (raw?.items) {
			return raw.items as IPlaylist[]
		}
		if (Array.isArray(raw)) {
			return raw as IPlaylist[]
		}
		return []
	}

	/**
	 * Transform category - Spotify format matches our interface
	 */
	transformCategory(raw: any): ICategory {
		return raw as ICategory
	}

	/**
	 * Transform search results from Spotify format
	 */
	transformSearchResults(raw: any): SearchResults {
		return {
			tracks: {
				items: raw.tracks?.items || [],
				total: raw.tracks?.total || 0,
				limit: raw.tracks?.limit || 0,
				offset: raw.tracks?.offset || 0,
			},
			artists: {
				items: raw.artists?.items || [],
				total: raw.artists?.total || 0,
				limit: raw.artists?.limit || 0,
				offset: raw.artists?.offset || 0,
			},
			albums: {
				items: raw.albums?.items || [],
				total: raw.albums?.total || 0,
				limit: raw.albums?.limit || 0,
				offset: raw.albums?.offset || 0,
			},
			playlists: {
				items: raw.playlists?.items || [],
				total: raw.playlists?.total || 0,
				limit: raw.playlists?.limit || 0,
				offset: raw.playlists?.offset || 0,
			},
		}
	}

	/**
	 * Transform homepage data - pass through Spotify format
	 */
	transformHomepage(raw: any) {
		return {
			newReleases: raw.newReleases || [],
			featured: raw.featured || [],
			categories: raw.categories || [],
			pop: raw.pop || [],
			chill: raw.chill || [],
			workout: raw.workout || [],
			focus: raw.focus || [],
			trendingAlbums: raw.trendingAlbums || [],
			popularArtists: raw.popularArtists || [],
		}
	}
}

// Export singleton instance
export const spotifyAdapter = new SpotifyAdapter()

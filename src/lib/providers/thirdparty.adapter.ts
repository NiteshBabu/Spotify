/**
 * RapidAPI Provider Adapter
 * 
 * Transforms RapidAPI Spotify responses to our unified interface types.
 */

import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ICategory } from '@/interfaces/categories'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { IMusicProviderAdapter, SearchResults } from './adapter.types'

export class ThirdPartyAdapter implements IMusicProviderAdapter {
	/**
	 * Extract ID from Spotify URI (spotify:track:xxx -> xxx)
	 */
	private extractId(uri: string): string {
		return uri?.split(':').pop() || uri
	}

	/**
	 * Transform RapidAPI track format to ITrack
	 */
	transformTrack(raw: any): ITrack {
		const data = raw.data || raw
		
		// RapidAPI Get_tracks returns Spotify-compatible format
		// Check if already in Spotify format: has album with images and artists without .items
		if (data.album?.images && data.artists && Array.isArray(data.artists) && !data.artists.items) {
			// Already in Spotify format, return as-is with minimal transformation
			return {
				...data,
				duration_ms: data.duration_ms || data.duration?.totalMilliseconds || 0,
			} as ITrack
		}
		
		// Handle album data from either albumOfTrack or album
		const albumData = data.albumOfTrack || data.album
		
		// Handle custom RapidAPI format (from artist_overview top-tracks or search endpoints)
		return {
			id: data.id || this.extractId(data.uri),
			name: data.name,
			duration_ms: data.duration?.totalMilliseconds || data.duration_ms || 0,
			artists: data.artists?.items?.map((artist: any) => ({
				id: this.extractId(artist.uri),
				name: artist.profile?.name,
				uri: artist.uri,
				type: 'artist',
				external_urls: { spotify: '' },
				href: '',
			})) || data.artists || [],
			album: albumData ? {
				id: albumData.id || this.extractId(albumData.uri),
				name: albumData.name,
				uri: albumData.uri,
				images: albumData.coverArt?.sources?.map((s: any) => ({
					url: s.url,
					height: s.height || 640,
					width: s.width || 640,
				})) || [],
				album_type: 'album',
				release_date: '',
				total_tracks: 0,
				type: 'album',
				artists: [],
				external_urls: { spotify: '' },
				href: '',
			} : data.album || undefined,
			preview_url: data.preview_url || null,
			uri: data.uri,
			track_number: data.trackNumber || data.track_number || 0,
			explicit: data.contentRating?.label !== 'NONE' || data.explicit || false,
			popularity: data.popularity || 0,
			disc_number: data.disc_number || 1,
			external_urls: data.external_urls || { spotify: '' },
			href: data.href || '',
			is_local: data.is_local || false,
			is_playable: data.playability?.playable ?? data.is_playable ?? true,
			type: 'track',
		} as ITrack
	}

	transformTracks(raw: any): ITrack[] {
		if (raw?.tracks) {
			return Array.isArray(raw.tracks) 
				? raw.tracks.map((t: any) => this.transformTrack(t))
				: []
		}
		if (Array.isArray(raw)) {
			return raw.map(t => this.transformTrack(t))
		}
		return []
	}

	/**
	 * Transform RapidAPI artist format to IArtist
	 */
	transformArtist(raw: any): IArtist {
		const data = raw.data || raw
		
		// Extract images from various possible locations in RapidAPI response
		let images: any[] = []
		if (data.visuals?.avatarImage?.sources) {
			images = data.visuals.avatarImage.sources.map((s: any) => ({
				url: s.url,
				height: s.height,
				width: s.width,
			}))
		} else if (data.images && Array.isArray(data.images)) {
			images = data.images
		} else if (data.avatar?.sources) {
			images = data.avatar.sources.map((s: any) => ({
				url: s.url,
				height: s.height,
				width: s.width,
			}))
		}
		
		return {
			id: this.extractId(data.uri || data.id || ''),
			name: data.profile?.name || data.name || '',
			uri: data.uri || '',
			images,
			followers: {
				total: data.stats?.followers || data.followers?.total || 0,
				href: '',
			},
			genres: data.profile?.genres || data.genres || [],
			popularity: data.stats?.monthlyListeners || data.popularity || 0,
			type: 'artist',
			external_urls: { spotify: '' },
			href: '',
		} as IArtist
	}

	transformArtists(raw: any): IArtist[] {
		if (raw?.artists) {
			return Array.isArray(raw.artists)
				? raw.artists.map((a: any) => this.transformArtist(a))
				: []
		}
		if (Array.isArray(raw)) {
			return raw.map(a => this.transformArtist(a))
		}
		return []
	}

	/**
	 * Transform RapidAPI album format to IAlbum
	 */
	transformAlbum(raw: any): IAlbum {
		const data = raw.data || raw
		
		// If already in Spotify-compatible format (has images array and artists array without .items)
		if (data.images && Array.isArray(data.images) && data.artists && Array.isArray(data.artists) && !data.artists.items) {
			// Already in Spotify format, return as-is ensuring tracks.items exists
			return {
				...data,
				tracks: data.tracks || { items: [] },
			} as IAlbum
		}
		
		// Handle custom RapidAPI format
		return {
			id: data.id || this.extractId(data.uri),
			name: data.name,
			uri: data.uri || '',
			images: data.coverArt?.sources?.map((s: any) => ({
				url: s.url,
				height: s.height,
				width: s.width,
			})) || data.images || [],
			artists: data.artists?.items?.map((artist: any) => ({
				id: this.extractId(artist.uri),
				name: artist.profile?.name,
				uri: artist.uri,
				type: 'artist',
				external_urls: { spotify: '' },
				href: '',
			})) || data.artists || [],
			release_date: data.date?.year ? `${data.date.year}` : data.release_date || '',
			total_tracks: data.tracks?.totalCount || data.tracksV2?.totalCount || data.total_tracks || 0,
			album_type: data.type || data.album_type || 'album',
			type: 'album',
			external_urls: data.external_urls || { spotify: '' },
			href: data.href || '',
			tracks: data.tracks?.items ? {
				items: data.tracks.items.map((item: any) => 
					this.transformTrack(item.track || item)
				)
			} : { items: [] },
		} as IAlbum
	}

	transformAlbums(raw: any): IAlbum[] {
		// RapidAPI returns albums.items[]
		if (raw?.albums?.items) {
			return raw.albums.items.map((a: any) => this.transformAlbum(a))
		}
		if (raw?.items) {
			return raw.items.map((a: any) => this.transformAlbum(a))
		}
		if (Array.isArray(raw)) {
			return raw.map(a => this.transformAlbum(a))
		}
		return []
	}

	/**
	 * Transform playlist data from third-party format to IPlaylist
	 */
	transformPlaylist(raw: any): IPlaylist {
		// TODO: Map third-party playlist format to IPlaylist
		return {
			id: raw.id || raw.playlistId,
			name: raw.name || raw.title || raw.playlistName,
			images: raw.images || (raw.image ? [{ url: raw.image, height: 640, width: 640 }] : []),
			description: raw.description || '',
			owner: raw.owner || { display_name: 'Unknown', id: '' },
			tracks: raw.tracks || { total: 0, items: [] },
			uri: raw.uri || `spotify:playlist:${raw.id}`,
			// Required IPlaylist fields with defaults
			collaborative: raw.collaborative || false,
			external_urls: raw.external_urls || { spotify: '' },
			href: raw.href || '',
			followers: raw.followers || { href: '', total: 0 },
			public: raw.public ?? null,
			snapshot_id: raw.snapshot_id || '',
			type: 'playlist',
			// Add other required IPlaylist fields
		} as IPlaylist
	}

	transformPlaylists(raw: any): IPlaylist[] {
		if (raw?.playlists?.items) {
			return raw.playlists.items.map((p: any) => this.transformPlaylist(p))
		}
		if (raw?.items) {
			return raw.items.map((p: any) => this.transformPlaylist(p))
		}
		if (Array.isArray(raw)) {
			return raw.map(p => this.transformPlaylist(p))
		}
		return []
	}

	/**
	 * Transform category data
	 */
	transformCategory(raw: any): ICategory {
		// TODO: Map third-party category format to ICategory
		return {
			id: raw.id || raw.categoryId,
			name: raw.name || raw.title,
			icons: raw.icons || (raw.icon ? [{ url: raw.icon }] : []),
		} as ICategory
	}

	/**
	 * Transform RapidAPI search results to unified SearchResults
	 */
	transformSearchResults(raw: any): SearchResults {
		// RapidAPI structure: tracks[], artists[], albums.items[], playlists.items[]
		return {
			tracks: {
				items: this.transformTracks(raw.tracks || []),
				total: raw.tracks?.length || 0,
				limit: 30,
				offset: 0,
			},
			artists: {
				items: this.transformArtists(raw.artists || []),
				total: raw.artists?.length || 0,
				limit: 30,
				offset: 0,
			},
			albums: {
				items: this.transformAlbums(raw.albums || { items: [] }),
				total: raw.albums?.totalCount || 0,
				limit: 30,
				offset: 0,
			},
			playlists: {
				items: this.transformPlaylists(raw.playlists || { items: [] }),
				total: raw.playlists?.totalCount || 0,
				limit: 30,
				offset: 0,
			},
		}
	}

	/**
	 * Transform homepage data
	 */
	transformHomepage(raw: any) {
		// TODO: Map third-party homepage format
		return {
			newReleases: this.transformAlbums(raw.newReleases || []),
			featured: this.transformPlaylists(raw.featured || []),
			categories: raw.categories || [],
			pop: this.transformPlaylists(raw.pop || []),
			chill: this.transformPlaylists(raw.chill || []),
			workout: this.transformPlaylists(raw.workout || []),
			focus: this.transformPlaylists(raw.focus || []),
			trendingAlbums: this.transformAlbums(raw.trendingAlbums || []),
			popularArtists: this.transformArtists(raw.popularArtists || []),
		}
	}
}

// Export singleton instance
export const thirdPartyAdapter = new ThirdPartyAdapter()

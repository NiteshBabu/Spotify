/**
 * Provider Adapter Interface
 * 
 * Each music provider must implement this interface to transform
 * their API responses into our unified interface types.
 */

import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ICategory } from '@/interfaces/categories'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'

/**
 * Search results from any provider
 */
export interface SearchResults {
	tracks: {
		items: ITrack[]
		total: number
		limit: number
		offset: number
	}
	artists: {
		items: IArtist[]
		total: number
		limit: number
		offset: number
	}
	albums: {
		items: IAlbum[]
		total: number
		limit: number
		offset: number
	}
	playlists: {
		items: IPlaylist[]
		total: number
		limit: number
		offset: number
	}
}

/**
 * Base adapter for transforming provider-specific responses
 * to our unified interfaces
 */
export interface IMusicProviderAdapter {
	/** Transform track data */
	transformTrack(raw: any): ITrack
	
	/** Transform multiple tracks */
	transformTracks(raw: any): ITrack[]
	
	/** Transform artist data */
	transformArtist(raw: any): IArtist
	
	/** Transform multiple artists */
	transformArtists(raw: any): IArtist[]
	
	/** Transform album data */
	transformAlbum(raw: any): IAlbum
	
	/** Transform multiple albums */
	transformAlbums(raw: any): IAlbum[]
	
	/** Transform playlist data */
	transformPlaylist(raw: any): IPlaylist
	
	/** Transform multiple playlists */
	transformPlaylists(raw: any): IPlaylist[]
	
	/** Transform category data */
	transformCategory(raw: any): ICategory
	
	/** Transform search results */
	transformSearchResults(raw: any): SearchResults
	
	/** Transform homepage data */
	transformHomepage(raw: any): {
		newReleases: IAlbum[]
		featured: IPlaylist[]
		categories: ICategory[]
		pop: IPlaylist[]
		chill: IPlaylist[]
		workout: IPlaylist[]
		focus: IPlaylist[]
		trendingAlbums: IAlbum[]
		popularArtists: IArtist[]
	}
}

import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ICategory } from '@/interfaces/categories'
import { IPagination } from '@/interfaces/pagination'
import { ITrack } from '@/interfaces/track'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery } from '@tanstack/react-query'

export function useHomepage() {
	return useQuery({
		queryKey: ['spotify', 'homepage'],
		queryFn: () => spotifyClientFetch('/homepage'),
	})
}

export function useNewReleases() {
	return useQuery({
		queryKey: ['spotify', 'new-releases'],
		queryFn: () => spotifyClientFetch<IAlbum[]>('/new-releases'),
		select: (d: IAlbum[]) => d.map((item) => parseSpotifyItem(item)),
	})
}

export interface ISearchResponse {
	tracks?: { items: ITrack[] }
	albums?: { items: IAlbum[] }
	artists?: { items: IArtist[] }
}
export function useSearch(q: string) {
	return useQuery<ISearchResponse>({
		queryKey: ['spotify', 'search', q],
		queryFn: () => spotifyClientFetch(`/search?q=${q}`),
	})
}

export function useFeatured() {
	return useQuery({
		queryKey: ['spotify', 'new-releases'],
		queryFn: () => spotifyClientFetch<IAlbum[]>('/new-releases'),
		select: (d: IAlbum[]) =>
			d.slice(0, 8).map((item) => parseSpotifyItem(item)),
	})
}

export function useCategories() {
	return useQuery({
		queryKey: ['spotify', 'categories'],
		queryFn: () => spotifyClientFetch<ICategory[]>(`/categories`),
		select: (d: ICategory[]) => d.map((item) => parseSpotifyItem(item)),
	})
}

export function useCategoryPlaylists(id: string) {
	return useQuery({
		queryKey: ['spotify', 'category', id],
		queryFn: () => spotifyClientFetch(`/category/${id}/playlists`),
		enabled: !!id,
	})
}

export function usePlaylist(id: string) {
	return useQuery({
		queryKey: ['spotify', 'playlist', id],
		queryFn: () => spotifyClientFetch(`/playlist/${id}`),
		enabled: !!id,
	})
}

export function useTrack(id: string) {
	return useQuery<ITrack>({
		queryKey: ['spotify', 'track', id],
		queryFn: () => spotifyClientFetch(`/tracks/${id}`),
		enabled: !!id,
	})
}
export function useTracks(ids: string) {
	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'tracks', ids],
		queryFn: () => spotifyClientFetch(`/tracks?ids=${encodeURIComponent(ids)}`),
		enabled: !!ids,
	})
}
export function usePlaylistTracks(ids: string) {
	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'playlist', 'tracks'],
		queryFn: () => spotifyClientFetch(`/tracks?ids=${encodeURIComponent(ids)}`),
		enabled: !!ids,
	})
}

export function useAlbum(id: string) {
	return useQuery<IAlbum>({
		queryKey: ['spotify', 'album', id],
		queryFn: () => spotifyClientFetch(`/albums/${id}`),
		enabled: !!id,
	})
}

export function useArtist(id: string) {
	return useQuery<IArtist>({
		queryKey: ['spotify', 'artist', id],
		queryFn: () => spotifyClientFetch(`/artists/${id}`),
		enabled: !!id,
	})
}

export function useAlbumsByArtist(id: string) {
	return useQuery<IPagination<IAlbum>>({
		queryKey: ['spotify', 'artist', 'albums', id],
		queryFn: () => spotifyClientFetch(`/artists/${id}/albums`),
		enabled: !!id,
	})
}
export function useTopTracksByArtist(id: string) {
	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'artist', 'top-tracks', id],
		queryFn: () => spotifyClientFetch(`/artists/${id}/top-tracks`),
		enabled: !!id,
	})
}

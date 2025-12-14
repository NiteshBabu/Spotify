import { IAlbum } from '@/interfaces/albums'
import { ICategory } from '@/interfaces/categories'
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

export function useSearch(q: string) {
	return useQuery({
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
	return useQuery({
		queryKey: ['spotify', 'track', id],
		queryFn: () => spotifyClientFetch(`/track/${id}`),
		enabled: !!id,
	})
}

export function useAlbum(id: string) {
	return useQuery<IAlbum>({
		queryKey: ['spotify', 'album', id],
		queryFn: () => spotifyClientFetch(`/album/${id}`),
		enabled: !!id,
	})
}

export function useArtist(id: string) {
	return useQuery<IAlbum>({
		queryKey: ['spotify', 'artist', id],
		queryFn: () => spotifyClientFetch(`/artists/${id}`),
		enabled: !!id,
	})
}

import { IAlbum } from '@/interfaces/albums'
import { ICategory } from '@/interfaces/categories'
import { ITrack } from '@/interfaces/track'
import {
	getLikedPlaylist,
	getPinnedPlaylists,
	getPlaylists,
} from '@/lib/dal/playlist.action'
import { LibraryItemBase, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery } from '@tanstack/react-query'

export function usePlaylist(id: string) {
	return useQuery({
		queryKey: ['spotify', 'playlist', id],
		queryFn: () => spotifyClientFetch(`/playlist/${id}`),
		enabled: !!id,
	})
}
export function useMyPlaylists() {
	return useQuery({
		queryKey: ['spotify', 'playlists'],
		queryFn: getPlaylists,
		select: (d) =>
			d
				.map(
					(item) =>
						parseSpotifyItem(item) as LibraryItemBase & { type: 'playlist' }
				)
				.filter((item): item is NonNullable<typeof item> => item != null),
	})
}

export function useLikedPlaylist() {
	return useQuery({
		queryFn: getLikedPlaylist,
		queryKey: ['spotify', 'liked-playlist'],
	})
}
export function usePinnedPlaylists() {
	return useQuery({
		queryFn: getPinnedPlaylists,
		queryKey: ['spotify', 'pinned-playlists'],
	})
}
export function usePlaylistTracks(ids: string) {
	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'playlist', 'tracks', ids],
		queryFn: () => spotifyClientFetch(`/tracks?ids=${encodeURIComponent(ids)}`),
		enabled: !!ids,
	})
}

export function useFeatured() {
	return useQuery({
		queryKey: ['spotify', 'new-releases'],
		queryFn: () => spotifyClientFetch<IAlbum[]>('/new-releases'),
		select: (d: IAlbum[]) =>
			d
				.slice(0, 8)
				.map((item) => parseSpotifyItem(item))
				.filter((item): item is NonNullable<typeof item> => item != null),
	})
}

export function useCategories() {
	return useQuery({
		queryKey: ['spotify', 'categories'],
		queryFn: () => spotifyClientFetch<ICategory[]>(`/categories`),
		select: (d: ICategory[]) =>
			d
				.map((item) => parseSpotifyItem(item))
				.filter((item): item is NonNullable<typeof item> => item != null),
	})
}

export function useCategoryPlaylists(id: string) {
	return useQuery({
		queryKey: ['spotify', 'category', id],
		queryFn: () => spotifyClientFetch(`/category/${id}/playlists`),
		enabled: !!id,
	})
}

export function useNewReleases() {
	return useQuery({
		queryKey: ['spotify', 'new-releases'],
		queryFn: () => spotifyClientFetch<IAlbum[]>('/new-releases'),
		select: (d: IAlbum[]) =>
			d
				.map((item) => parseSpotifyItem(item))
				.filter((item): item is NonNullable<typeof item> => item != null),
	})
}

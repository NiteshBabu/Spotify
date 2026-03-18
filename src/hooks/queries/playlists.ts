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
import { useUser } from '@clerk/nextjs'
import { useQuery } from '@tanstack/react-query'

export function usePlaylist(id: string) {
	return useQuery({
		queryKey: ['spotify', 'playlist', id],
		queryFn: () => spotifyClientFetch(`/playlist/${id}`),
		enabled: !!id,
	})
}
export function usePlaylists(ids: string) {
	return useQuery({
		queryKey: ['spotify', 'playlist', ids],
		queryFn: () => spotifyClientFetch(`/playlists?ids=${encodeURIComponent(ids)}`),
		enabled: !!ids,
	})
}
export function useMyPlaylists() {
	const { isSignedIn, isLoaded } = useUser()

	return useQuery({
		queryKey: ['spotify', 'playlists'],
		queryFn: getPlaylists,
		select: (d) =>
			d
				.map((item) => {
					return parseSpotifyItem(item) as LibraryItemBase & {
						type: 'playlist'
					}
				})
				.filter((item): item is NonNullable<typeof item> => item != null),
		enabled: isLoaded && isSignedIn,
	})
}

export function useLikedPlaylist() {
	const { isSignedIn, isLoaded } = useUser()
	return useQuery({
		queryFn: getLikedPlaylist,
		queryKey: ['spotify', 'liked-playlist'],
		enabled: isSignedIn && isLoaded,
	})
}
export function usePinnedPlaylists() {
	const { isSignedIn, isLoaded } = useUser()
	return useQuery({
		queryFn: getPinnedPlaylists,
		queryKey: ['spotify', 'pinned-playlists'],
		enabled: isSignedIn && isLoaded,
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
		queryFn: () => spotifyClientFetch<IAlbum[]>('/new-releases?category=pop'),
		select: (d: IAlbum[]) =>
			d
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

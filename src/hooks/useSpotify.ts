import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ICategory } from '@/interfaces/categories'
import { IPagination } from '@/interfaces/pagination'
import { IPlaylist } from '@/interfaces/playlists'
import { ITrack } from '@/interfaces/track'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { createPlaylist, deletePlaylist } from '@/lib/user.action'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { usePathname, useRouter } from 'next/navigation'
import { toast } from 'sonner'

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

export function useCreatePlaylist() {
	const queryClient = useQueryClient()
	const router = useRouter()
	return () => {
		toast.promise(createPlaylist, {
			loading: 'Creating playlist...',
			success: (res) => {
				if (!res.id) {
					throw new Error('something went wrong')
				}

				router.push(`/playlists/${res.id}`)

				queryClient.setQueryData(['spotify', 'playlists'], (old: [] = []) => [
					res,
					...(old ?? []),
				])
				return `${res.name} Playlist created.`
			},
			error: 'Something went wrong.',
		})
	}
}
export function useDeletePlaylist() {
	const pathname = usePathname()
	const queryClient = useQueryClient()
	const router = useRouter()

	const { mutate } = useMutation({
		mutationFn: deletePlaylist,

		onMutate: async (id: string) => {
			await queryClient.cancelQueries({
				queryKey: ['spotify', 'playlists'],
			})

			const previous = queryClient.getQueryData<IPlaylist[]>([
				'spotify',
				'playlists',
			])

			queryClient.setQueryData<IPlaylist[]>(
				['spotify', 'playlists'],
				(old) => old?.filter((p) => p.id !== id) ?? []
			)

			return { previous, id }
		},

		onError: (_err, _id, context) => {
			toast.error(_err.message)
			queryClient.setQueryData(['spotify', 'playlists'], context?.previous)
		},

		onSuccess: (_d, _id, context) => {
			toast.success('Playlist deleted successfully')
			if (pathname === `/playlists/${context?.id}`) {
				router.replace('/')
			}
		},
	})

	return mutate
}

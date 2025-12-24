import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPagination } from '@/interfaces/pagination'
import { ITrack } from '@/interfaces/track'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery, UseQueryResult } from '@tanstack/react-query'

export function useArtist(id: string, multiple?: false): UseQueryResult<IArtist>
export function useArtist(
	id: string,
	multiple: true
): UseQueryResult<{ artists: IArtist[] }>
export function useArtist(id: string, multiple: boolean = false) {
	return useQuery({
		queryKey: ['spotify', 'artist', id, multiple],
		queryFn: () =>
			spotifyClientFetch(
				`/artists/${multiple ? `?ids=${encodeURIComponent(id)}` : id}`
			),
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

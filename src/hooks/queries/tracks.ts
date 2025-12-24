import { ITrack } from '@/interfaces/track'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { getLikedSongs } from '@/lib/user.action'
import { useQuery } from '@tanstack/react-query'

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

export function useLikedSongs() {
	return useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
}

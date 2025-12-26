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
export function useTracks(ids: string[]) {
	const { data: liked = [] } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'tracks', ids],
		queryFn: () =>
			spotifyClientFetch(`/tracks?ids=${encodeURIComponent(ids.join(','))}`),
		enabled: !!(ids && liked.length > 0),
		select: (d) => {
			// insert liked timestamp if exists in liked songs
			const likedMap = new Map(liked.map((l) => [l.trackId, l.likedAt]))
			return {
				tracks: d.tracks.filter(Boolean).map((t) => ({
					...t,
					likedAt: likedMap.get(t.id),
				})),
			}
		},
	})
}

export function useLikedSongs() {
	return useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-playlist'],
	})
}

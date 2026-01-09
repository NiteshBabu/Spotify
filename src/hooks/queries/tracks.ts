import { ITrack } from '@/interfaces/track'
import { getLikedSongs, getRecentlyPlayed } from '@/lib/dal/track.action'
import { LibraryItemBase, LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery } from '@tanstack/react-query'

export function useTrack(id: string) {
	const { data: liked = [] } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})

	return useQuery<ITrack & (LibraryItemBase & { type: 'track' })>({
		queryKey: ['spotify', 'track', id],
		queryFn: () => spotifyClientFetch(`/tracks/${id}`),
		enabled: !!id,
		select: (d) => {
			// insert liked timestamp if exists in liked songs
			const likedMap = new Map(liked.map((l) => [l.trackId, l.likedAt]))
			return {
				...d,
				likedAt: likedMap.get(d.id),
			}
		},
	})
}
export function useTracks(ids: string[]) {
	const { data: liked = [] } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
	return useQuery<{ tracks: (ITrack & LibraryTrackItem)[] }>({
		queryKey: ['spotify', 'tracks', ids],
		queryFn: () =>
			spotifyClientFetch(`/tracks?ids=${encodeURIComponent(ids.join(','))}`),
		enabled: !!ids,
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
		queryKey: ['spotify', 'liked-songs'],
	})
}

export function useRecentlyPlayed() {
	const { data: liked = [] } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
	return useQuery({
		queryKey: ['spotify', 'recently-played'],
		queryFn: getRecentlyPlayed,
		select: (d) => {
			// insert liked timestamp if exists in liked songs
			const likedMap = new Map(liked.map((l) => [l.trackId, l.likedAt]))
			return d.map((t) => ({
				...t,
				trackSnapshot: {
					...t.trackSnapshot,
					likedAt: likedMap.get(t.trackId),
				},
			}))
		},
	})
}

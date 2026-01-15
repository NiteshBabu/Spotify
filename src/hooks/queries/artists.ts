import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { IPagination } from '@/interfaces/pagination'
import { ITrack } from '@/interfaces/track'
import { getFollowedArtists } from '@/lib/dal/artist.action'
import { getLikedSongs } from '@/lib/dal/track.action'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQuery, UseQueryResult } from '@tanstack/react-query'
import { useMemo } from 'react'

// export function useArtist(id: string, multiple?: false): UseQueryResult<IArtist>
// export function useArtist(
// 	id: string,
// 	multiple: true
// ): UseQueryResult<{ artists: IArtist[] }>
// export function useArtist(id: string, multiple: boolean = false) {
// 	const { data: followedArtists = [] } = useQuery({
// 		queryFn: getFollowedArtists,
// 		queryKey: ['spotify', 'followed-artists'],
// 	})

// 	return useQuery<{ artists: IArtist[] } | IArtist>({
// 		queryKey: ['spotify', 'artist', id, multiple],
// 		queryFn: () =>
// 			spotifyClientFetch(
// 				`/artists/${multiple ? `?ids=${encodeURIComponent(id)}` : id}`
// 			),
// 		enabled: !!(id && followedArtists.length > 0),
// 		select: (d) => {
// 			// insert followed timestamp if exists in followed artists
// 			const followArtistMap = new Map(
// 				followedArtists.map((item) => [item.artistId, item.followedAt])
// 			)
// 			if (Object.keys(d).includes('artists')) {
// 				return {
// 					artists: d.artists.filter(Boolean).map((item) => ({
// 						...item,
// 						followedAt: followArtistMap.get(item.id),
// 					})),
// 				}
// 			}
// 			return {
// 				...d,
// 				followedAt: followArtistMap.get(d.id),
// 			}
// 		},
// 	})
// }

export function useArtist(id: string): UseQueryResult<IArtist> {
	const { data: followedArtists = [] } = useQuery({
		queryKey: ['spotify', 'followed-artists'],
		queryFn: getFollowedArtists,
		enabled: !!id,
	})

	const followMap = useMemo(
		() => new Map(followedArtists.map((a) => [a.artistId, a.followedAt])),
		[followedArtists]
	)

	return useQuery({
		queryKey: ['spotify', 'artist', id],
		enabled: !!id,
		queryFn: async () => {
			const [artist, overview] = await Promise.all([
				spotifyClientFetch<IArtist>(`/artists/${id}`),
				spotifyClientFetch<any>(`/artist-overview?id=${id}`, true),
			])

			return {
				...artist,
				profile: overview.data.artist.profile,
				stats: overview.data.artist.stats,
				imageContent: overview.data.artist.visuals,
				relatedContent: overview.data.artist.relatedContent,
				followedAt: followMap.get(artist.id),
			}
		},
	})
}

export function useFollowedArtists() {
	return useQuery({
		queryFn: getFollowedArtists,
		queryKey: ['spotify', 'followed-artists'],
	})
}

export function useArtists(
	ids: string[]
): UseQueryResult<(IArtist & { followedAt?: Date })[]> {
	const { data: followedArtists = [] } = useQuery({
		queryKey: ['spotify', 'followed-artists'],
		queryFn: getFollowedArtists,
	})

	const followMap = useMemo(
		() => new Map(followedArtists.map((a) => [a.artistId, a.followedAt])),
		[followedArtists]
	)

	return useQuery({
		queryKey: ['spotify', 'artists', ids],
		enabled: ids.length > 0,
		queryFn: () =>
			spotifyClientFetch(`/artists?ids=${encodeURIComponent(ids.join(','))}`),
		select: (d) =>
			d.artists.filter(Boolean).map((artist) => ({
				...artist,
				followedAt: followMap.get(artist.id),
			})),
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
	const { data: liked = [] } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})

	return useQuery<{ tracks: ITrack[] }>({
		queryKey: ['spotify', 'artist', 'top-tracks', id],
		queryFn: () => spotifyClientFetch(`/artists/${id}/top-tracks`),
		enabled: !!id,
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

import { artistsQuery } from '@/hooks/queries'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import {
	getfollowedArtists,
	getLikedPlaylist,
	getPlaylists,
} from '@/lib/user.action'
import { sortTimeByType } from '@/lib/utils'
import { useLibraryStore } from '@/store/library.store'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useLibraryData() {
	const { search, filter, orderBy } = useLibraryStore()

	const likedPlaylistsQuery = useQuery({
		queryFn: getLikedPlaylist,
		queryKey: ['spotify', 'liked-playlist'],
	})
	const playlistsQuery = useQuery({
		queryFn: getPlaylists,
		queryKey: ['spotify', 'playlists'],
	})
	const followedArtistsQuery = useQuery({
		queryFn: getfollowedArtists,
		queryKey: ['spotify', 'followed-artists'],
	})

	const followArtistIds = useMemo(
		() => followedArtistsQuery.data?.map((f) => f.artistId) ?? [],
		[followedArtistsQuery.data]
	)

	const { data: _followedArtists } = artistsQuery.useArtists(followArtistIds)

	const likedPlaylist = likedPlaylistsQuery.data
		? [parseSpotifyItem(likedPlaylistsQuery.data)]
		: []

	const playlists = playlistsQuery.data
		? playlistsQuery.data.map((p) => parseSpotifyItem(p))
		: []
	const followedArtists = _followedArtists
		? _followedArtists.map((p) => parseSpotifyItem(p))
		: []

	const filteredEntity = useMemo(() => {
		let result = [...likedPlaylist, ...playlists, ...followedArtists].filter(
			(item): item is NonNullable<typeof item> => item !== null
		)

		if (filter) {
			result = result.filter(
				(item) => item && item.type.toLowerCase() === filter.toLowerCase()
			)
		}

		if (search) {
			result = result.filter(
				(item) =>
					item?.title.toLowerCase().includes(search.toLowerCase()) ||
					item?.subtitles?.[0].text.toLowerCase().includes(search.toLowerCase())
			)
		}
		if (orderBy === 'name') {
			result = [...result].sort((x, y) => x.title.localeCompare(y.title))
		}
		if (orderBy === 'timestamp') {
			result = [
				...result.sort((x, y) => {
					const xt =
						sortTimeByType[x.type as keyof typeof sortTimeByType](
							x
						)?.getTime() ?? 0
					const yt =
						sortTimeByType[y.type as keyof typeof sortTimeByType](
							y
						)?.getTime() ?? 0
					return yt - xt
				}),
			]
		}
		return result
	}, [filter, search, orderBy, likedPlaylist, playlists, followedArtists])

	return filteredEntity
}

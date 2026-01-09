import { artistsQuery, playlistsQuery } from '@/hooks/queries'

import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { sortTimeByType } from '@/lib/utils'
import { useLibraryStore } from '@/store/library.store'
import { useMemo } from 'react'

export function useLibraryData() {
	const { search, filter, orderBy } = useLibraryStore()

	const likedPlaylistQuery = playlistsQuery.useLikedPlaylist()
	const pinnedPlaylistsQuery = playlistsQuery.usePinnedPlaylists()
	const myPlaylistsQuery = playlistsQuery.useMyPlaylists()

	const followedArtistsQuery = artistsQuery.useFollowedArtists()
	const followArtistIds = useMemo(
		() => followedArtistsQuery.data?.map((f) => f.artistId) ?? [],
		[followedArtistsQuery.data]
	)
	const { data: _followedArtists } = artistsQuery.useArtists(followArtistIds)

	const likedPlaylist = likedPlaylistQuery.data
		? [parseSpotifyItem(likedPlaylistQuery.data)]
		: []

	const playlists = myPlaylistsQuery.data
		? myPlaylistsQuery.data.map((p) => parseSpotifyItem(p))
		: []
	const followedArtists = _followedArtists
		? _followedArtists.map((p) => parseSpotifyItem(p))
		: []

	const pinnedIds = useMemo(
		() => new Set(pinnedPlaylistsQuery.data?.map((p) => p.playlistId) ?? []),
		[pinnedPlaylistsQuery.data]
	)
	const filteredEntity = useMemo(() => {
		let items = [...likedPlaylist, ...playlists, ...followedArtists].filter(
			(item): item is NonNullable<typeof item> => item !== null
		)

		items = items.map((item) =>
			item.type === 'playlist'
				? { ...item, isPinned: pinnedIds.has(item.id) }
				: item
		)

		if (filter) {
			items = items.filter((i) => i.type.toLowerCase() === filter.toLowerCase())
		}

		if (search) {
			const q = search.toLowerCase()
			items = items.filter(
				(i) =>
					i.title.toLowerCase().includes(q) ||
					i.subtitles?.[0]?.text.toLowerCase().includes(q)
			)
		}

		const pinned: typeof items = []
		const unpinned: typeof items = []

		for (const item of items) {
			if (item.isPinned) pinned.push(item)
			else unpinned.push(item)
		}

		if (orderBy === 'name') {
			pinned.sort((a, b) => a.title.localeCompare(b.title))
			unpinned.sort((a, b) => a.title.localeCompare(b.title))
		}

		if (orderBy === 'timestamp') {
			pinned.sort((a, b) => {
				const at =
					sortTimeByType[a.type as keyof typeof sortTimeByType](a)?.getTime() ??
					0
				const bt =
					sortTimeByType[b.type as keyof typeof sortTimeByType](b)?.getTime() ??
					0
				return bt - at
			})

			unpinned.sort((a, b) => {
				const at =
					sortTimeByType[a.type as keyof typeof sortTimeByType](a)?.getTime() ??
					0
				const bt =
					sortTimeByType[b.type as keyof typeof sortTimeByType](b)?.getTime() ??
					0
				return bt - at
			})
		}

		return [...pinned, ...unpinned]
	}, [
		filter,
		search,
		orderBy,
		likedPlaylist,
		playlists,
		followedArtists,
		pinnedIds,
	])

	return filteredEntity
}

import { albumsQuery, artistsQuery, playlistsQuery } from '@/hooks/queries'

import { getLibraryItems } from '@/lib/dal/playlist.action'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { sortTimeByType } from '@/lib/utils'
import { useLibraryStore } from '@/store/library.store'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'

export function useLibraryData() {
	const { search, filter, orderBy, currentFolderId } = useLibraryStore()

	const likedPlaylistQuery = playlistsQuery.useLikedPlaylist()
	const pinnedPlaylistsQuery = playlistsQuery.usePinnedPlaylists()

	const { data: allUserItems = [] } = useQuery({
		queryKey: ['spotify', 'library'],
		queryFn: getLibraryItems,
	})

	const followedArtistsQuery = artistsQuery.useFollowedArtists()
	const followArtistIds = useMemo(
		() => followedArtistsQuery.data?.map((f) => f.artistId) ?? [],
		[followedArtistsQuery.data]
	)
	const { data: _followedArtists } = artistsQuery.useArtists(followArtistIds)

	const savedAlbumsQuery = albumsQuery.useSavedAlbums()
	const savedAlbumIds = useMemo(
		() => savedAlbumsQuery.data?.map((a) => a.albumId) ?? [],
		[savedAlbumsQuery.data]
	)
	const { data: _savedAlbums } = albumsQuery.useAlbums(savedAlbumIds)

	const { folders, playlists } = useMemo(() => {
		const itemsWithCounts = allUserItems.map((item) => {
			if (item.type === 'folder') {
				const playlistCount = allUserItems.filter(
					(child) => child.parentId === item.id && child.type === 'playlist'
				).length
				const folderCount = allUserItems.filter(
					(child) => child.parentId === item.id && child.type === 'folder'
				).length
				return { ...item, playlistCount, folderCount }
			}
			return item
		})

		const filteredFolders = itemsWithCounts
			.filter((item) => item.type === 'folder' && item.parentId === currentFolderId)
			.map((f) => parseSpotifyItem(f, 'folder'))

		const filteredPlaylists = itemsWithCounts
			.filter((item) => item.type === 'playlist' && item.parentId === currentFolderId)
			.map((p) => parseSpotifyItem(p))

		return {
			folders: filteredFolders,
			playlists: filteredPlaylists,
		}
	}, [allUserItems, currentFolderId])

	const likedPlaylist =
		currentFolderId === null && likedPlaylistQuery.data
			? [parseSpotifyItem(likedPlaylistQuery.data)]
			: []

	const followedArtists =
		currentFolderId === null && _followedArtists
			? _followedArtists.map((p) => parseSpotifyItem(p))
			: []

	const savedAlbums =
		currentFolderId === null && _savedAlbums
			? _savedAlbums.map((a) => parseSpotifyItem(a))
			: []

	const pinnedIds = useMemo(
		() => new Set(pinnedPlaylistsQuery.data?.map((p) => p.playlistId) ?? []),
		[pinnedPlaylistsQuery.data]
	)
	const filteredEntity = useMemo(() => {
		let items = [...likedPlaylist, ...folders, ...playlists, ...followedArtists, ...savedAlbums].filter(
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
		folders,
		playlists,
		followedArtists,
		savedAlbums,
		pinnedIds,
	])

	return filteredEntity
}

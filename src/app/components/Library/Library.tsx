'use client'

import { useTracks } from '@/hooks/useSpotify'
import { IEntityType } from '@/interfaces/spotify'
import { LibraryModeIcons } from '@/lib/constants'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getLikedSongs, getPlaylists } from '@/lib/user.action'
import { useLibraryStore } from '@/store/library'
import { useQuery } from '@tanstack/react-query'
import {
	ChevronDown,
	ExpandIcon,
	FolderIcon,
	LibraryIcon,
	Plus,
} from 'lucide-react'
import { useMemo } from 'react'
import { CreatePlaylistPopup } from './CreatePlaylistPopup'
import { Filters } from './Filters'
import LibraryNode from './LibraryNode'
import LibraryContextMenu from './NodeContextMenus/LibraryContextMenu'
import LibraryLayout from './NodeContextMenus/LibraryLayout'

export interface IFilters {
	type: IEntityType
}

export default function Library() {
	const { mode, search, setSearch, filter, orderBy } = useLibraryStore()

	const { data: liked } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})
	const playlistsQuery = useQuery({
		queryFn: getPlaylists,
		queryKey: ['spotify', 'playlists'],
	})
	const likedSongsQuery = useTracks(liked?.join(',') || '')

	const likedSongs = likedSongsQuery.data
		? likedSongsQuery.data.tracks.map((s) => parseSpotifyItem(s))
		: []
	const playlists = playlistsQuery.data
		? playlistsQuery.data.map((p) =>
				parseSpotifyItem({ ...p, type: 'playlist' })
		  )
		: []

	const filteredEntity = useMemo(() => {
		let result = [...playlists, ...likedSongs].filter(Boolean)

		if (filter) {
			result = result.filter(
				(item) => item && item.type.toLowerCase() === filter.toLowerCase()
			)
		}

		if (search) {
			result = result.filter(
				(item) =>
					item.title.toLowerCase().includes(search.toLowerCase()) ||
					item.subtitles?.[0].text.toLowerCase().includes(search.toLowerCase())
			)
		}
		if (orderBy === 'name') {
			result = [...result].sort((x, y) => x.title.localeCompare(y.title))
		}
		if (orderBy === 'created_at') {
			result = [
				...result
					.filter((item) => item.type === 'playlist' && item.created_at)
					.sort((x, y) => y.created_at - x.created_at),
				...result.filter((item) => item.type != 'playlist'),
			]
		}
		return result
	}, [filter, search, orderBy, likedSongs, playlists])

	return (
		<div className='h-full flex flex-col text-sm '>
			<div className='pr-4'>
				<div className='flex items-center justify-between mb-4'>
					<div className='flex items-center gap-2 font-semibold text-neutral-100'>
						{/* TODO: Toggle Panel */}
						<LibraryIcon size={18} />
						Your Library
					</div>

					<div className='flex items-center gap-2'>
						<button className='p-1 hover:bg-neutral-700 rounded'>
							<CreatePlaylistPopup trigger={<Plus size={18} />} />
						</button>

						<button className='p-1 hover:bg-neutral-700 rounded'>
							{/* TODO: Go To Liked Pages */}
							<ExpandIcon size={18} />
						</button>
					</div>
				</div>

				<Filters />

				<div className='flex items-center justify-between mb-2'>
					<input
						placeholder='Search in your library'
						type='search'
						className='bg-elevated rounded px-3 py-2 outline-none'
						onChange={(e) => setSearch(e.target.value)}
						value={search}
					/>

					{/* TODO: Maybe Grid & List Item */}
					<LibraryContextMenu>
						<div className='flex items-center gap-1 opacity-60'>
							{orderBy} {LibraryModeIcons[mode]}
						</div>
					</LibraryContextMenu>
				</div>
			</div>

			<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
				<LibraryNode
					id={'liked'}
					title='Liked Songs'
					subtitle='Playlist'
					type='likedSongs'
				/>

				{!likedSongsQuery.isFetching &&
				!playlistsQuery.isFetching &&
				filteredEntity.length <= 0 ? (
					filter ? (
						<p className='text-center opacity-60 text-sm font-bold my-5'>
							Please try changing filters
						</p>
					) : (
						<p className='text-center opacity-60 text-sm font-bold my-5'>
							It's so lonely here, please like something or create playlists.
						</p>
					)
				) : (
					''
				)}
				<LibraryLayout items={filteredEntity} />
			</div>
			{/* TODO: Spotify Like Folder Items */}
			{/* <FolderItem name='Party' playlistCount={10} />
			<FolderItem name='Wedding' playlistCount={3} /> */}
		</div>
	)
}

function FolderItem({ name, playlistCount }: any) {
	return (
		<div className='flex items-center gap-3 p-2 rounded hover:bg-neutral-800 cursor-pointer'>
			<div className='w-10 h-10 bg-neutral-800 rounded flex items-center justify-center'>
				<FolderIcon />
			</div>
			<div className='flex flex-col'>
				<span className='font-medium'>{name}</span>
				<span className='text-neutral-400 text-xs'>
					{playlistCount} playlists
				</span>
			</div>

			<ChevronDown size={16} className='ml-auto text-neutral-400' />
		</div>
	)
}

function Skeleton() {
	return Array.from({ length: 10 }).map((_, index) => (
		<div className='flex gap-3 p-2' key={index}>
			<div className='w-15 h-12 rounded inline-block bg-spotify/10 animate-pulse'></div>
			<div className='grid w-full items-center'>
				<div className='w-4/5 h-6 rounded inline-block bg-spotify/10 animate-pulse'></div>
				<div className='w-1/3 h-4 rounded inline-block bg-spotify/10 animate-pulse'></div>
			</div>
		</div>
	))
}

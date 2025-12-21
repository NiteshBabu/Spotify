'use client'

import { useTracks } from '@/hooks/useSpotify'
import { IEntityType } from '@/interfaces/spotify'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getLikedSongs, getPlaylists } from '@/lib/user.action'
import { useMusicPlayer } from '@/store/musicPlayer'
import { useQuery } from '@tanstack/react-query'
import {
	ChevronDown,
	ExpandIcon,
	FileMusicIcon,
	FolderIcon,
	HeartIcon,
	LibraryIcon,
	PlayIcon,
	Plus,
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import { CreatePlaylistPopup } from './CreatePlaylistPopup'
import Filters from './Filters'
import { SidebarItemContextMenu } from './SidebarItemContextMenu'

export interface IFilters {
	type: IEntityType
}

export default function Sidebar() {
	const [filters, setFilters] = useState<IFilters | null>(null)
	const [searchQuery, setSearchQuery] = useState<string>('')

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

		if (filters?.type) {
			result = result.filter((item) => item && item.type === filters.type)
		}

		if (searchQuery) {
			result = result.filter(
				(item) =>
					item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
					item.subtitles[0].text
						.toLowerCase()
						.includes(searchQuery.toLowerCase())
			)
		}
		return result
	}, [filters?.type, searchQuery, likedSongs, playlists])

	return (
		<div className='h-full flex flex-col text-sm text-neutral-200'>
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

			<Filters filters={filters} setFilters={setFilters} />

			<div className='flex items-center justify-between mb-2'>
				<input
					placeholder='Search in your library'
					type='search'
					className='bg-elevated rounded px-3 py-2 outline-none'
					onChange={(e) => setSearchQuery(e.target.value)}
					value={searchQuery}
				/>

				{/* TODO: Maybe Grid & List Item */}
				<button className='flex items-center gap-1 text-xs text-neutral-400 hover:text-white'>
					Recents
					<ChevronDown size={14} />
				</button>
			</div>

			<div className='overflow-y-auto flex-1 pr-2 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1'>
				<SidebarItem
					id={'liked'}
					title='Liked Songs'
					subtitle='Playlist'
					type='likedSongs'
				/>
				{filteredEntity.map((l, index) => (
					<SidebarItem
						key={index}
						id={l.id}
						title={l.title}
						image={l.image}
						subtitle={l.subtitles[0]?.text}
						type={l.type}
					/>
				))}
			</div>
			{/* TODO: Spotify Like Folder Items */}
			<FolderItem name='Party' playlistCount={10} />
			<FolderItem name='Wedding' playlistCount={3} />
		</div>
	)
}

function SidebarItem({ id, image, title, subtitle, type }: any) {
	const { setMusicId } = useMusicPlayer()
	return (
		<SidebarItemContextMenu item={{ id, title }}>
			<Link href={`/${type}s/${id}`}>
				<div className='flex items-center gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300 '>
					<div className='relative w-12 h-12 shrink-0 grid place-content-center'>
						{image ? (
							<img src={image} alt={title} className='rounded object-cover' />
						) : type === 'likedSongs' ? (
							<div className='bg-linear-to-br from-[#753ef7] via-[#6366f1] to-[#b5fde2] absolute inset-0 grid place-content-center rounded '>
								<HeartIcon fill='white' stroke='none' size={25} />
							</div>
						) : (
							<FileMusicIcon />
						)}
						<button
							onClick={() => setMusicId(id)}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
							<PlayIcon className='fill-white stroke-none' />
						</button>
					</div>

					<div className='flex flex-col truncate'>
						<span className='font-medium text-base text-white truncate'>
							{title}
						</span>
						<span className='text-neutral-400 text-sm truncate'>
							{subtitle}
						</span>
					</div>
				</div>
			</Link>
		</SidebarItemContextMenu>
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

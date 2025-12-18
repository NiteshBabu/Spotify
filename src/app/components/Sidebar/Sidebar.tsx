'use client'

import SkeletonWrapper from '@/components/SkeletonWrapper'
import { useTracks } from '@/hooks/useSpotify'
import { IEntityType } from '@/interfaces/spotify'
import { getLikedSongs } from '@/lib/user.action'
import { useMusicPlayer } from '@/store/musicPlayer'
import { useQuery } from '@tanstack/react-query'
import {
	ChevronDown,
	ExpandIcon,
	FolderIcon,
	LibraryIcon,
	PlayIcon,
	Plus,
} from 'lucide-react'
import Link from 'next/link'
import { useMemo, useState } from 'react'
import Filters from './Filters'

export interface IFilters {
	type: IEntityType
}

export default function Sidebar() {
	const [filters, setFilters] = useState<IFilters | null>({
		type: 'track',
	})
	const [searchQuery, setSearchQuery] = useState<string>('')

	const { data: liked } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})

	const { data, isLoading: likedSongsIsFetching } = useTracks(
		liked?.join(',') || ''
	)

	const likedSongs = data?.tracks ?? []

	const filteredEntity = useMemo(() => {
		let result = likedSongs

		if (filters?.type) {
			result = result.filter((item) => item && item.type === filters.type)
		}

		if (searchQuery) {
			result = result.filter(
				(item) =>
					(item &&
						item.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
					item.artists.some((artist) =>
						artist.name.toLowerCase().includes(searchQuery.toLowerCase())
					)
			)
		}
		return result
	}, [filters?.type, searchQuery, likedSongs])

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
						{/* TODO: Create Folders */}
						<Plus size={18} />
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
				<SkeletonWrapper className='w-full' isFetching={likedSongsIsFetching}>
					{filteredEntity?.map(
						(l) =>
							l && (
								<Link href={`/${l.type}s/${l.id}`} key={l.id}>
									<SidebarItem
										id={l.id}
										title={l.name}
										image={l.album.images?.[0].url}
										subtitle={l.artists.map((artist) => artist.name).join(',')}
									/>
								</Link>
							)
					)}
				</SkeletonWrapper>
			</div>
			{/* TODO: Spotify Like Folder Items */}
			<FolderItem name='Party' playlistCount={10} />
			<FolderItem name='Wedding' playlistCount={3} />
		</div>
	)
}

function SidebarItem({ id, image, title, subtitle }: any) {
	const { setMusicId } = useMusicPlayer()
	return (
		<div className='flex items-center gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300 '>
			<div className='relative w-12 h-12 shrink-0'>
				<img src={image} alt={title} className='rounded object-cover' />
				<button
					onClick={() => setMusicId(id)}
					className='absolute inset-0 z-10 grid place-content-center bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
					<PlayIcon className='fill-white stroke-none' />
				</button>
			</div>

			<div className='flex flex-col truncate'>
				<span className='font-medium truncate'>{title}</span>
				<span className='text-neutral-400 text-xs truncate capitalize'>
					{subtitle}
				</span>
			</div>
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

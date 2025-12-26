'use client'

import { IEntityType } from '@/interfaces/spotify'
import { LibraryModeIcons, LibraryOrderBy } from '@/lib/constants'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import {
	ChevronDown,
	FolderIcon,
	LibraryIcon,
	Maximize2,
	Minimize2,
	PlusIcon,
} from 'lucide-react'
import { CreatePlaylistPopup } from './components/CreatePlaylistPopup'
import { Filters } from './components/Filters'
import LibraryLayout from './components/LibraryLayout'
import LibraryContextMenu from './components/NodeContextMenus/LibraryContextMenu'
import { useLibraryData } from './hooks/useLibraryData'

export interface IFilters {
	type: IEntityType
}

export default function Library({
	onToggleExpand,
}: {
	onToggleExpand: () => void
}) {
	const { mode, search, setSearch, orderBy } = useLibraryStore()
	const { libraryMode, collapseLibrary } = useLayoutStore()

	const { likedPlaylist, filteredEntity } = useLibraryData()

	return (
		<div className='h-full flex flex-col text-sm group/library'>
			<div className='pr-4'>
				<div className='flex items-center justify-between mb-4 '>
					<div className='flex items-center font-semibold -translate-x-7 text-base gap-2 group-hover/library:translate-x-0 group-hover/library:gap-1 duration-300 '>
						<button
							className='pr-1 cursor-pointer opacity-80 hover:opacity-100 hover:brightness-125'
							onClick={collapseLibrary}>
							<LibraryIcon
								size={18}
								className='opacity-0 group-hover/library:opacity-100 duration-300'
							/>
						</button>
						Your Library
					</div>

					<div className='flex items-center gap-2'>
						<CreatePlaylistPopup
							trigger={
								<button
									className='flex gap-1 rounded-full bg-accent items-center justify-between px-4 py-2 cursor-pointer hover:brightness-125 duration-300 font-bold'
									title='Create Playlist'>
									<PlusIcon size={20} className='stroke-2 opacity-80' />
									Create
								</button>
							}
						/>

						<button
							className='p-2 hover:bg-subtle rounded-full cursor-pointer'
							title={
								libraryMode === 'normal'
									? 'Expand Your Library'
									: 'Minimise Your Library'
							}
							onClick={onToggleExpand}>
							{libraryMode === 'normal' ? (
								<Maximize2 size={18} />
							) : (
								<Minimize2 size={18} />
							)}
						</button>
					</div>
				</div>
				<div
					className={cn(libraryMode === 'expanded' && 'flex justify-between')}>
					<Filters />
					<div className='flex items-center justify-between gap-5 mb-2'>
						<input
							placeholder='Search in your library'
							type='search'
							className='bg-elevated rounded px-3 py-1 outline-none'
							onChange={(e) => setSearch(e.target.value)}
							value={search}
						/>

						<LibraryContextMenu>
							<div className='flex items-center gap-1 opacity-60 hover:scale-105 hover:opacity-100 cursor-pointer duration-300'>
								{LibraryOrderBy[orderBy]} {LibraryModeIcons[mode]}
							</div>
						</LibraryContextMenu>
					</div>
				</div>
			</div>

			<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
				{likedPlaylist && <LibraryLayout items={[likedPlaylist]} />}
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

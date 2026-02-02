import { IEntityType } from '@/interfaces/spotify'
import { useLibraryStore } from '@/store/library.store'
import { X } from 'lucide-react'

export function Filters({ availableTypes = new Set() }: { availableTypes?: Set<IEntityType> }) {
	const { filter, setFilter } = useLibraryStore()
	
	const hasMultipleTypes = availableTypes.size > 1
	
	if (!hasMultipleTypes && !filter) return null
	
	return (
		<div
			className={`${
				filter ? 'pl-8' : ''
			} flex items-center gap-2 mb-4 overflow-x-scroll relative`}>
			{filter && (
				<button
					className='bg-elevated hover:bg-elevated-secondary p-1 rounded-full whitespace-nowrap cursor-pointer fixed left-4'
					onClick={() => setFilter(null)}>
					<X size={20} />
				</button>
			)}
			{availableTypes.has('playlist') && (
				<button
					className={`${
						filter === 'playlist'
							? 'bg-white text-black hover:bg-white/90'
							: 'bg-elevated hover:bg-elevated-secondary'
					} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
					onClick={() => setFilter('playlist')}>
					Playlists
				</button>
			)}
			{availableTypes.has('folder') && (
				<button
					className={`${
						filter === 'folder'
							? 'bg-white text-black hover:bg-white/90'
							: 'bg-elevated hover:bg-elevated-secondary'
					} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
					onClick={() => setFilter('folder')}>
					Folders
				</button>
			)}
			{availableTypes.has('artist') && (
				<button
					className={`${
						filter === 'artist'
							? 'bg-white text-black hover:bg-white/90'
							: 'bg-elevated hover:bg-elevated-secondary'
					} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
					onClick={() => setFilter('artist')}>
					Artists
				</button>
			)}
			{availableTypes.has('album') && (
				<button
					className={`${
						filter === 'album'
							? 'bg-white text-black hover:bg-white/90'
							: 'bg-elevated hover:bg-elevated-secondary'
					} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
					onClick={() => setFilter('album')}>
					Albums
				</button>
			)}
		</div>
	)
}

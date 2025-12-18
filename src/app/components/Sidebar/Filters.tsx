import { X } from 'lucide-react'
import { Dispatch, SetStateAction } from 'react'
import { type IFilters } from './Sidebar'

function Filters({
	filters,
	setFilters,
}: {
	filters: IFilters | null
	setFilters: Dispatch<SetStateAction<IFilters | null>>
}) {
	return (
		<div className='flex items-center gap-2 mb-4 overflow-x-scroll'>
			{filters && (
				<button
					className='bg-elevated hover:bg-elevated-secondary p-1  rounded-full whitespace-nowrap cursor-pointer'
					onClick={() => setFilters(null)}>
					<X size={20} />
				</button>
			)}
			<button
				className={`${
					filters?.type === 'track'
						? 'bg-white text-black hover:bg-white/90'
						: 'bg-elevated hover:bg-elevated-secondary'
				} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
				onClick={(old) =>
					setFilters({
						...old,
						type: 'track',
					})
				}>
				Songs
			</button>
			<button
				className={`${
					filters?.type === 'playlist'
						? 'bg-white text-black hover:bg-white/90'
						: 'bg-elevated hover:bg-elevated-secondary'
				} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
				onClick={(old) =>
					setFilters({
						...old,
						type: 'playlist',
					})
				}>
				Playlists
			</button>
			<button
				className={`${
					filters?.type === 'artist'
						? 'bg-white text-black hover:bg-white/90'
						: 'bg-elevated hover:bg-elevated-secondary'
				} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
				onClick={(old) =>
					setFilters({
						...old,
						type: 'artist',
					})
				}>
				Artists
			</button>
			<button
				className={`${
					filters?.type === 'album'
						? 'bg-white text-black hover:bg-white/90'
						: 'bg-elevated hover:bg-elevated-secondary'
				} px-4 py-1.5 hover:bg-neutral-700 rounded-full whitespace-nowrap cursor-pointer`}
				onClick={(old) =>
					setFilters({
						...old,
						type: 'album',
					})
				}>
				Albums
			</button>
		</div>
	)
}

export default Filters

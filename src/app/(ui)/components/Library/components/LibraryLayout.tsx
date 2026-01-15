import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useUser } from '@clerk/nextjs'
import { useLibraryData } from '../hooks/useLibraryData'
import Node from './Nodes'

export default function LibraryLayout() {
	const items = useLibraryData()
	const { mode } = useLibraryStore()
	const { isSignedIn } = useUser()

	if (!isSignedIn) return null

	if (['list', 'compact'].includes(mode)) return <ListLayout items={items} />
	if (['grid', 'grid-compact'].includes(mode))
		return <GridLayout items={items} />
}

const ListLayout = ({ items }: { items: LibraryItemBase[] }) => {
	const { libraryMode } = useLayoutStore()
	return (
		<>
			{libraryMode === 'expanded' && (
				<div className='grid grid-cols-[minmax(100px,3fr)_1fr_1fr] gap-3 font-bold opacity-60 px-4 pb-2 border-b mb-4'>
					<p>Title</p>
					<p className='text-right'>Created On</p>
					<p className='text-right'>Updated On</p>
				</div>
			)}
			<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
				{items.map((item, index) => (
					<Node key={index} node={item} />
				))}
			</div>
		</>
	)
}
const GridLayout = ({ items }: { items: LibraryItemBase[] }) => {
	const { libraryMode } = useLayoutStore()
	return (
		<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
			<div
				className={cn(
					'grid',
					libraryMode === 'expanded'
						? 'grid-cols-[repeat(auto-fit,minmax(160px,1fr))]'
						: 'grid-cols-[repeat(auto-fit,minmax(100px,1fr))]'
				)}>
				{items.map((item, index) => (
					<Node key={index} node={item} />
				))}
			</div>
		</div>
	)
}

import { getFolders } from '@/lib/dal/playlist.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useUser } from '@clerk/nextjs'
import { useQuery } from '@tanstack/react-query'
import { useLibraryData } from '../hooks/useLibraryData'
import Node from './Nodes'

export default function LibraryLayout() {
	const items = useLibraryData()
	const { mode, currentFolderId } = useLibraryStore()
	const { isSignedIn } = useUser()

	const { data: allFolders = [] } = useQuery({
		queryKey: ['spotify', 'folders'],
		queryFn: getFolders,
		enabled: isSignedIn,
	})

	if (!isSignedIn) return null

	if (['list', 'compact'].includes(mode))
		return <ListLayout items={items} folders={allFolders} currentFolderId={currentFolderId} />
	if (['grid', 'grid-compact'].includes(mode))
		return <GridLayout items={items} folders={allFolders} currentFolderId={currentFolderId} />
}

const ListLayout = ({
	items,
	folders,
	currentFolderId,
}: {
	items: LibraryItemBase[]
	folders: any[]
	currentFolderId: string | null
}) => {
	const { libraryMode } = useLayoutStore()

	if (currentFolderId && items.length === 0) {
		return (
			<div className='flex flex-col items-center justify-center h-full text-center px-8'>
				<h2 className='text-2xl font-bold mb-2'>This folder looks empty</h2>
				<p className='text-muted-foreground'>Start adding playlists or folders</p>
			</div>
		)
	}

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
				{items.map((item) => (
					<Node key={item.id} node={item} folders={folders} />
				))}
			</div>
		</>
	)
}
const GridLayout = ({
	items,
	folders,
	currentFolderId,
}: {
	items: LibraryItemBase[]
	folders: any[]
	currentFolderId: string | null
}) => {
	const { libraryMode } = useLayoutStore()

	if (currentFolderId && items.length === 0) {
		return (
			<div className='flex flex-col items-center justify-center h-full text-center px-8'>
				<h2 className='text-2xl font-bold mb-2'>This folder looks empty</h2>
				<p className='text-muted-foreground'>Start adding playlists or folders</p>
			</div>
		)
	}

	return (
		<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2'>
			<div
				className={cn(
					'grid',
					libraryMode === 'expanded'
						? 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))]'
						: 'grid-cols-[repeat(auto-fill,minmax(100px,1fr))]'
				)}>
				{items.map((item) => (
					<Node key={item.id} node={item} folders={folders} />
				))}
			</div>
		</div>
	)
}

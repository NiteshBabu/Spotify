import { useDropTarget } from '@/hooks/useDragAndDrop'
import { IEntityType } from '@/interfaces/spotify'
import { getFolders } from '@/lib/dal/playlist.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useUser } from '@clerk/nextjs'
import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { useLibraryData } from '../hooks/useLibraryData'
import LibraryPaneContextMenu from './NodeContextMenus/LibraryPaneContextMenu'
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

export function useAvailableTypes(items: LibraryItemBase[]): Set<IEntityType> {
	return useMemo(() => {
		const types = new Set<IEntityType>(items.map(item => item.type))
		return types
	}, [items])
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
	const { isDragNavigating } = useLibraryStore()
	
	const currentFolderName = currentFolderId 
		? folders.find((f: any) => f.id === currentFolderId)?.title || 'this folder'
		: 'Your Library'
	
	
	const { ref: dropRef, isOver } = useDropTarget(
		currentFolderId,
		currentFolderId ? 'folder' : 'root',
		currentFolderName
	)

	if (currentFolderId && items.length === 0) {
		return (
			<LibraryPaneContextMenu items={items}>
				<div 
					ref={dropRef as any}
					className={cn(
						'flex flex-col items-center justify-center h-full text-center px-8 transition-colors',
						isOver && 'bg-spotify/10 border-2 border-dashed border-spotify rounded-lg'
					)}>
					<h2 className='text-2xl font-bold mb-2'>This folder looks empty</h2>
					<p className='text-muted-foreground'>Start adding playlists or folders</p>
				</div>
			</LibraryPaneContextMenu>
		)
	}

	return (
		<LibraryPaneContextMenu items={items}>
			<div 
				ref={dropRef as any}
				className={cn(
					'h-full flex flex-col transition-all duration-300',
					isOver && 'bg-spotify/5',
					isDragNavigating && 'opacity-60'
				)}>
				{libraryMode === 'expanded' && (
					<div className='grid grid-cols-[minmax(100px,3fr)_1fr_1fr] gap-3 font-bold opacity-60 px-4 pb-2 border-b mb-4'>
						<p>Title</p>
						<p className='text-right'>Created On</p>
						<p className='text-right'>Updated On</p>
					</div>
				)}
				<div className='overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2 pb-36'>
					{items.map((item, index) => (
						<Node key={item.id || `item-${index}`} node={item} folders={folders} />
					))}
				</div>
			</div>
		</LibraryPaneContextMenu>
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
	const { isDragNavigating } = useLibraryStore()
	
	const currentFolderName = currentFolderId 
		? folders.find((f: any) => f.id === currentFolderId)?.title || 'this folder'
		: 'Your Library'
	
	
	const { ref: dropRef, isOver } = useDropTarget(
		currentFolderId,
		currentFolderId ? 'folder' : 'root',
		currentFolderName
	)

	if (currentFolderId && items.length === 0) {
		return (
			<LibraryPaneContextMenu items={items}>
				<div 
					ref={dropRef as any}
					className={cn(
						'flex flex-col items-center justify-center h-full text-center px-8 transition-colors',
						isOver && 'bg-spotify/10 border-2 border-dashed border-spotify rounded-lg'
					)}>
					<h2 className='text-2xl font-bold mb-2'>This folder looks empty</h2>
					<p className='text-muted-foreground'>Start adding playlists or folders</p>
				</div>
			</LibraryPaneContextMenu>
		)
	}

	return (
		<LibraryPaneContextMenu items={items}>
			<div 
				ref={dropRef as any}
				className={cn(
					'overflow-y-auto flex-1 scrollbar-thin scrollbar-thumb-neutral-700 scrollbar-track-transparent space-y-1 -ml-2 transition-all duration-300',
					isOver && 'bg-spotify/5',
					isDragNavigating && 'opacity-60'
				)}>
				<div
					className={cn(
						'grid',
						libraryMode === 'expanded'
							? 'grid-cols-[repeat(auto-fill,minmax(160px,1fr))]'
							: 'grid-cols-[repeat(auto-fill,minmax(100px,1fr))]'
					)}>
					{items.map((item, index) => (
						<Node key={item.id || `item-${index}`} node={item} folders={folders} />
					))}
				</div>
			</div>
		</LibraryPaneContextMenu>
	)
}

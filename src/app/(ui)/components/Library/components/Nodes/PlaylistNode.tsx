import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useDraggableItem } from '@/hooks/useDragAndDrop'
import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { LibraryMode, useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { FileMusicIcon, PinIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'

export default function PlaylistNode({ node }: { node: LibraryRootItem }) {
	const { setMusic } = useMusicPlayer()
	const { mode } = useLibraryStore()
	const { libraryMode } = useLayoutStore()

	const { ref: dragRef, isDragging } = useDraggableItem({
		id: node.id,
		type: 'playlist',
		title: node.title,
		parentId: node.parentId,
	})

	if (['grid', 'grid-compact'].includes(mode))
		return <PlaylistNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <PlaylistNodeCompact node={node} />
	// defaults to list
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				ref={dragRef as React.RefObject<HTMLDivElement>}
				className={cn(
					'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300',
					isDragging && 'opacity-50',
				)}
				id={node.isLiked ? 'liked-playlist' : `library-playlist-${node.id}`}>
				<div className='flex gap-3 items-center'>
					<div className='relative grid place-content-center shrink-0 w-12 h-12 rounded-sm overflow-hidden'>
						{node.image ? (
							<img
								src={node.image}
								alt={node.title}
								className='object-cover'
							/>
						) : (
							<FileMusicIcon />
						)}
						<button
							onClick={() => setMusic(node)}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 group/play cursor-pointer'>
							<PlayIcon className='fill-white stroke-none group-hover/play:scale-110 duration-300' />
						</button>
					</div>
					<div className='grid'>
						<span className='font-medium text-base text-white truncate'>
							{node.title}
						</span>
						<div className='flex items-center gap-1'>
							{node.isPinned && (
								<PinIcon
									className='rotate-45 fill-spotify stroke-spotify'
									size='15'
								/>
							)}
							<span className='text-white opacity-60 text-sm truncate'>
								{node.subtitles?.[0].text}
							</span>
						</div>
					</div>
				</div>
				{libraryMode === 'expanded' && node.createdAt && (
					<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.createdAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
				{libraryMode === 'expanded' && node.updatedAt && (
					<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.updatedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

const PlaylistNodeGrid = ({
	node,
	mode,
}: {
	node: LibraryRootItem
	mode: LibraryMode
}) => {
	const { setMusic } = useMusicPlayer()
	const { ref: dragRef, isDragging } = useDraggableItem({
		id: node.id,
		type: 'playlist',
		title: node.title,
		parentId: node.parentId,
	})

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				ref={dragRef as React.RefObject<HTMLDivElement>}
				className={cn(
					'grid items-center gap-2 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300',
					isDragging && 'opacity-50',
				)}>
				<div className='relative aspect-square grid place-content-center bg-subtle-secondary/30 rounded-sm'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded-sm aspect-square object-cover'
						/>
					) : (
						<FileMusicIcon size={50} />
					)}
					<SpotifyButton
						buttonType='play'
						onClick={() => setMusic(node)}
						className='absolute z-10 opacity-0 group-hover:opacity-100 right-0.5 bottom-0.5 translate-y-5 group-hover:translate-y-0 duration-300 scale-85 hover:scale-90'
					/>
				</div>

				{mode === 'grid' && (
					<div className='flex flex-col truncate'>
						<span className='font-medium text-white text-base truncate'>
							{node.title}
						</span>
						<div className='flex items-center gap-1'>
							{node.isPinned && (
								<PinIcon
									className='rotate-45 fill-spotify stroke-spotify'
									size='15'
								/>
							)}
							<span className='text-white opacity-60 text-sm truncate'>
								{node.subtitles?.[0].text}
							</span>
						</div>
					</div>
				)}
			</div>
		</Link>
	)
}

const PlaylistNodeCompact = ({ node }: { node: LibraryRootItem }) => {
	const { libraryMode } = useLayoutStore()
	const { ref: dragRef, isDragging } = useDraggableItem({
		id: node.id,
		type: 'playlist',
		title: node.title,
		parentId: node.parentId,
	})

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				ref={dragRef as React.RefObject<HTMLDivElement>}
				className={cn(
					libraryMode === 'expanded' &&
					'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3',
					'p-1.5 rounded-sm group hover:bg-subtle cursor-pointer duration-300',
					isDragging && 'opacity-50',
				)}>
				<div className='flex gap-1 items-center truncate'>
					<img src={node.image} alt="" className='h-5 w-5 rounded-full mr-1' />
					<span className='font-medium text-white truncate text-base leading-5'>
						{node.title}
					</span>
					-
					<div className='flex items-center gap-1'>
						{node.isPinned && (
							<PinIcon
								className='rotate-45 fill-spotify stroke-spotify'
								size='15'
							/>
						)}
						<span className='text-white opacity-60 text-sm truncate'>
							{node.subtitles?.[0].text}
						</span>
					</div>
				</div>
				{libraryMode === 'expanded' && node.createdAt && (
					<p className='font-medium truncate opacity-60 group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.createdAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
				{libraryMode === 'expanded' && node.updatedAt && (
					<p className='font-medium truncate opacity-60 group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.updatedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { LibraryAlbumItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useLayoutStore } from '@/store/layout.store'
import { LibraryMode, useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { DiscAlbumIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'

export default function AlbumNode({ node }: { node: LibraryAlbumItem }) {
	const { setMusic } = useMusicPlayer()
	const { mode } = useLibraryStore()
	const { libraryMode } = useLayoutStore()


	if (['grid', 'grid-compact'].includes(mode))
		return <AlbumNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <AlbumNodeCompact node={node} />

	// defaults to list
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				className={cn(
					'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300'
				)}
				id={`library-album-${node.id}`}>
				<div className='flex gap-3 items-center'>
					<div className='relative grid place-content-center shrink-0 w-12 h-12 rounded-sm overflow-hidden'>
						{node.image ? (
							<img
								src={node.image}
								alt={node.title}
								className='object-cover w-full h-full'
							/>
						) : (
							<DiscAlbumIcon />
						)}
						<button
							onClick={(e) => {
								e.preventDefault()
								setMusic(node)
							}}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 group/play cursor-pointer'>
							<PlayIcon className='fill-white stroke-none group-hover/play:scale-110 duration-300' />
						</button>
					</div>
					<div className='grid'>
						<span className='font-medium text-base text-white truncate'>
							{node.title}
						</span>
						<span className='text-white opacity-60 text-sm truncate'>
							{node.subtitles?.[0]?.text}
						</span>
					</div>
				</div>
				{libraryMode === 'expanded' && node.savedAt && (
					<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.savedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
				{libraryMode === 'expanded' && <div />}
			</div>
		</Link>
	)
}

const AlbumNodeGrid = ({
	node,
	mode,
}: {
	node: LibraryAlbumItem
	mode: LibraryMode
}) => {
	const { setMusic } = useMusicPlayer()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className={cn('grid items-center gap-2 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300')}>
				<div className='relative aspect-square grid place-content-center bg-subtle-secondary/30 rounded-sm'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded-sm aspect-square object-cover'
						/>
					) : (
						<DiscAlbumIcon size={50} />
					)}
					<SpotifyButton
						buttonType='play'
						onClick={(e) => {
							e.preventDefault()
							setMusic(node)
						}}
						className='absolute z-10 opacity-0 group-hover:opacity-100 right-0.5 bottom-0.5 translate-y-5 group-hover:translate-y-0 duration-300 scale-85 hover:scale-90'
					/>
				</div>

				{mode === 'grid' && (
					<div className='flex flex-col truncate'>
						<span className='font-medium text-white text-base truncate'>
							{node.title}
						</span>
						<span className='text-white opacity-60 text-sm truncate'>
							{node.subtitles?.[0]?.text}
						</span>
					</div>
				)}
			</div>
		</Link>
	)
}

const AlbumNodeCompact = ({ node }: { node: LibraryAlbumItem }) => {
	const { libraryMode } = useLayoutStore()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				className={cn(
					libraryMode === 'expanded' &&
					'grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3',
					'p-1.5 rounded-sm group hover:bg-subtle cursor-pointer duration-300'
				)}>
				<div className='flex gap-1 items-center truncate min-w-0'>
					<img src={node.image} alt=""  className='h-5 w-5 rounded-full mr-1'/>
					{/* <DiscAlbumIcon className='shrink-0 text-spotify mr-1' size={20} /> */}
					<p className='font-medium text-white truncate'>{node.title}</p>
					<span className='text-white opacity-60'>-</span>
					<p className='text-white opacity-60 text-sm truncate'>
						{node.subtitles?.[0]?.text}
					</p>
				</div>
				{libraryMode === 'expanded' && node.savedAt && (
					<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.savedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
				{libraryMode === 'expanded' && <div />}
			</div>
		</Link>
	)
}

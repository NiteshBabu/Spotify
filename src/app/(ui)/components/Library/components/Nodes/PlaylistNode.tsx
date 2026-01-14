import { LibraryRootItem } from '@/lib/parseSpotifyItems'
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

	if (['grid', 'grid-compact'].includes(mode))
		return <PlaylistNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <PlaylistNodeCompact node={node} />
	// defaults to list
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				className='grid grid-cols-[minmax(100px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300'
				id={node.isLiked ? 'liked-playlist' : `library-playlist-${node.id}`}>
				<div className='flex gap-3 items-center'>
					<div className='relative grid place-content-center shrink-0 w-12 h-12 rounded'>
						{node.image ? (
							<img
								src={node.image}
								alt={node.title}
								className='rounded object-cover'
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
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300 '>
				<div className='relative aspect-square grid place-content-center bg-subtle rounded overflow-hidden shrink-0'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded object-cover w-full h-full'
						/>
					) : (
						<FileMusicIcon />
					)}
					<button
						onClick={() => setMusic(node)}
						className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
						<PlayIcon className='fill-white stroke-none' />
					</button>
				</div>

				{mode === 'grid' && (
					<div className='flex flex-col truncate'>
						<span className='font-medium text-white truncate'>
							{node.title}
						</span>
						<div className='flex items-center gap-1'>
							{node.isPinned && (
								<PinIcon
									className='rotate-45 fill-spotify stroke-spotify'
									size='15'
								/>
							)}
							<span className='text-sm truncate'>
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
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid grid-cols-[minmax(100px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300'>
				<div className='flex gap-1 items-center truncate'>
					<span className='font-medium text-white truncate'>{node.title}</span>-
					<div className='flex items-center gap-1'>
						{node.isPinned && (
							<PinIcon
								className='rotate-45 fill-spotify stroke-spotify'
								size='15'
							/>
						)}
						<span className='text-sm truncate'>{node.subtitles?.[0].text}</span>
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

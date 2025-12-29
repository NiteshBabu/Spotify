import { LibraryRootItem } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { LibraryMode, useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'

export default function PlaylistNode({ node }: { node: LibraryRootItem }) {
	const { setMusicId } = useMusicPlayer()
	const { mode } = useLibraryStore()
	const { libraryMode } = useLayoutStore()

	if (['grid', 'grid-compact'].includes(mode))
		return <PlaylistNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <PlaylistNodeCompact node={node} />
	// defaults to list
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div
				className='flex items-center justify-between gap-3 p-2 rounded-md group hover:bg-neutral-800 cursor-pointer duration-300'
				id={node.isLiked ? 'liked-playlist' : ''}>
				<div className='flex gap-3 items-center'>
					<div className='relative w-12 aspect-square grid place-content-center bg-subtle rounded-md overflow-hidden'>
						{node.image ? (
							<img
								src={node.image}
								alt={node.title}
								className='rounded-md object-cover w-full h-full'
							/>
						) : (
							<FileMusicIcon />
						)}
						<button
							onClick={() => setMusicId(node.id)}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
							<PlayIcon className='fill-white stroke-none' />
						</button>
					</div>
					<div className='flex flex-col truncate'>
						<span className='font-medium text-base text-white truncate'>
							{node.title}
						</span>
						<span className='text-neutral-400 text-sm truncate'>
							{node.subtitles?.[0].text}
						</span>
					</div>
				</div>
				{libraryMode === 'expanded' && node.createdAt && (
					<p className='font-medium opacity-60 truncate px-5 group-hover:opacity-100'>
						{formatDistanceToNow(node.createdAt, {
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
	const { setMusicId } = useMusicPlayer()
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded-md group hover:bg-neutral-800 cursor-pointer duration-300 '>
				<div className='relative aspect-square grid place-content-center bg-subtle-secondary rounded-md'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded-md object-cover w-full h-full'
						/>
					) : (
						<FileMusicIcon size={40} />
					)}
					<button
						onClick={() => setMusicId(node.id)}
						className='bg-spotify rounded-full absolute w-10 aspect-square right-2 bottom-2 z-10 grid place-content-center opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
						<PlayIcon className='fill-black stroke-none' />
					</button>
				</div>
				{mode === 'grid' && (
					<div className='flex flex-col truncate'>
						<span className='font-medium text-white truncate'>
							{node.title}
						</span>
						<span className='text-neutral-400 text-xs truncate'>
							{node.subtitles[0].text}
						</span>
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
			<div className='flex items-center justify-between p-2 rounded-md group hover:bg-subtle cursor-pointer duration-300 '>
				<div className='flex gap-1 items-center truncate'>
					<span className='font-medium text-white truncate'>{node.title}</span>-
					<span className='text-neutral-400 text-xs truncate'>
						{node.subtitles[0].text}
					</span>
				</div>
				{libraryMode === 'expanded' && node.createdAt && (
					<p className='font-medium text-white truncate px-5'>
						{formatDistanceToNow(node.createdAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

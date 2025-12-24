import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function TrackNode({ node }: { node: LibraryItemBase }) {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()

	if (['grid', 'grid-compact'].includes(mode))
		return <TrackNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <TrackNodeCompact node={node} />

	// defaults to list
	return (
		<div
			className='flex items-center gap-3 p-2 rounded group hover:bg-subtle cursor-pointer duration-300'
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative w-12 h-12 shrink-0 grid place-content-center'>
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
					onClick={() => setMusicId(node.id)}
					className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
					<PlayIcon className='fill-white stroke-none' />
				</button>
			</div>

			<div className='flex flex-col truncate'>
				<Link href={`/${node.type}s/${node.id}`} className='hover:underline'>
					<span className='font-medium text-base text-white truncate'>
						{node.title}
					</span>
				</Link>
				<span className='text-neutral-400 text-sm truncate'>
					{node.subtitles.map((s, index) =>
						s.href ? (
							<Link
								className='after:content-[","] last:after:content-[""] hover:underline'
								key={index}
								href={s.href}>
								{s.text}
							</Link>
						) : (
							s.text
						)
					)}
				</span>
			</div>
		</div>
	)
}

const TrackNodeGrid = ({ node, mode }) => {
	const { setMusicId } = useMusicPlayer()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded-md group hover:bg-subtle cursor-pointer duration-300'>
				<div className='relative aspect-square grid place-content-center'>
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

const TrackNodeCompact = ({ node }: { node: LibraryItemBase }) => {
	const { libraryMode } = useLayoutStore()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='flex items-center justify-between gap-2 p-2 rounded-md group hover:bg-subtle cursor-pointer duration-300 '>
				<div className='flex gap-1 items-center truncate'>
					<p className='font-medium text-white truncate'>{node.title}</p>-
					<p className='text-neutral-400 text-xs truncate'>
						{node.subtitles[0].text}
					</p>
				</div>
				{libraryMode === 'expanded' && (
					<p className='font-medium text-white truncate px-5'>
						{formatDistanceToNow(new Date('2025-10-10'), {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

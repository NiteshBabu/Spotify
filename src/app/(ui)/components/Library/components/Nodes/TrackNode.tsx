import { LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { LibraryMode, useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function TrackNode({ node }: { node: LibraryTrackItem }) {
	const { setMusic } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()
	const { libraryMode } = useLayoutStore()

	if (['grid', 'grid-compact'].includes(mode))
		return <TrackNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <TrackNodeCompact node={node} />

	// defaults to list
	return (
		<div
			className='flex items-center justify-between gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300'
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='flex items-center gap-3'>
				<div className='relative w-12 h-12 shrink-0 grid place-content-center'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded-sm object-cover'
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

				<div className='flex flex-col truncate'>
					<Link href={`/${node.type}s/${node.id}`} className='hover:underline'>
						<span className='font-medium text-base text-white truncate'>
							{node.title}
						</span>
					</Link>
					<span className='text-md truncate'>
						{node.subtitles?.map((s, index) =>
							s.href ? (
								<Link
									className='after:content-[","] last:after:content-[""] hover:underline'
									key={s.href}
									href={s.href}>
									{s.text}
								</Link>
							) : (
								<span key={`${node.id}-subtitle-${index}`}>{s.text}</span>
							)
						)}
					</span>
				</div>
			</div>
			{libraryMode === 'expanded' && node.likedAt && (
				<p className='font-medium opacity-60 truncate px-5 group-hover:opacity-100'>
					{formatDistanceToNow(node.likedAt, {
						includeSeconds: true,
						addSuffix: true,
					})}
				</p>
			)}
		</div>
	)
}

const TrackNodeGrid = ({
	node,
	mode,
}: {
	node: LibraryTrackItem
	mode: LibraryMode
}) => {
	const { setMusic } = useMusicPlayer()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300'>
				<div className='relative aspect-square grid place-content-center'>
					{node.image ? (
						<img
							src={node.image}
							alt={node.title}
							className='rounded-sm object-cover w-full h-full'
						/>
					) : (
						<FileMusicIcon />
					)}
					<button
						onClick={() => setMusic(node)}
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
							{node.subtitles?.[0].text}
						</span>
					</div>
				)}
			</div>
		</Link>
	)
}

const TrackNodeCompact = ({ node }: { node: LibraryTrackItem }) => {
	const { libraryMode } = useLayoutStore()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='flex items-center justify-between gap-2 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300 '>
				<div className='flex gap-1 items-center truncate'>
					<p className='font-medium text-white truncate'>{node.title}</p>-
					<p className='text-neutral-400 text-xs truncate'>
						{node.subtitles?.[0].text}
					</p>
				</div>
				{libraryMode === 'expanded' && node.likedAt && (
					<p className='font-medium text-white truncate px-5'>
						{formatDistanceToNow(node.likedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

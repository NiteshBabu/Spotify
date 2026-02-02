import { LibraryAlbumItem } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function AlbumNode({ node }: { node: LibraryAlbumItem }) {
	const { setMusic } = useMusicPlayer()
	const { libraryMode } = useLayoutStore()

	const router = useRouter()

	return (
		<div
			className='grid grid-cols-[minmax(100px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded-sm group hover:bg-neutral-800 cursor-pointer duration-300'
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative w-12 h-12 shrink-0 grid place-content-center'>
				<img
					src={node.image}
					alt={node.title}
					className='rounded-full object-cover'
				/>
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
				<span className='text-neutral-400 text-sm truncate'>
					{node.subtitles?.map((s, index) =>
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
			{libraryMode === 'expanded' && node.createdAt && (
				<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
					{formatDistanceToNow(node.createdAt, {
						includeSeconds: true,
						addSuffix: true,
					})}
				</p>
			)}
		</div>
	)
}

export function AlbumNodeGrid({ node }: { node: LibraryAlbumItem }) {
	const { setMusic } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()
	return (
		<div
			className='grid gap-3 p-2 rounded-sm group hover:bg-neutral-800 cursor-pointer duration-300 '
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative rounded-full overflow-hidden grid place-content-center aspect-square'>
				<img
					src={node.image}
					alt={node.title}
					className='rounded-full object-cover'
				/>

				<button
					onClick={() => setMusic(node)}
					className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
					<PlayIcon className='fill-white stroke-none' />
				</button>
			</div>

			{mode === 'grid' && (
				<div className='flex flex-col truncate'>
					<span className='font-medium text-white truncate'>
						<Link
							href={`/${node.type}s/${node.id}`}
							className='hover:underline'>
							<span className='font-medium text-white truncate'>
								{node.title}
							</span>
						</Link>
					</span>
					<span className='text-neutral-400 text-xs truncate'>
						{node.subtitles?.[0].text}
					</span>
				</div>
			)}
		</div>
	)
}

export function AlbumNodeCompact({ node }: { node: LibraryAlbumItem }) {
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded-sm group hover:bg-neutral-800 cursor-pointer duration-300 '>
				<div className='flex gap-1 items-center truncate'>
					<span className='font-medium text-white truncate'>{node.title}</span>
					<span className='text-neutral-400 text-xs truncate'>
						- {node.subtitles?.[0].text}
					</span>
				</div>
			</div>
		</Link>
	)
}

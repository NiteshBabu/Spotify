import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function ArtistNode({ node }: { node: LibraryItemBase }) {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()

	if (['grid', 'grid-compact'].includes(mode))
		return <ArtistNodeGrid node={node} mode={mode} />
	if (mode === 'compact') return <ArtistNodeCompact node={node} />
	return (
		<div
			className='flex items-center gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300 '
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative w-12 h-12 rounded-full overflow-hidden grid place-content-center'>
				{node.image ? (
					<img
						src={node.image}
						alt={node.title}
						className='rounded-full object-cover'
					/>
				) : (
					//  : node.type === 'likedSongs' ? (
					// 	<img src='/liked-songs.png' alt='' className='rounded' />
					// )
					// <div className='bg-linear-to-br from-[#753ef7] via-[#6366f1] to-[#b5fde2] absolute inset-0 grid place-content-center rounded '>
					// 	{/* <HeartIcon fill='white' stroke='none' size={25} /> */}
					// </div>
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
export function ArtistNodeGrid({ node }: { node: LibraryItemBase }) {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()

	return (
		<div
			className='grid gap-3 p-2 rounded group hover:bg-neutral-800 cursor-pointer duration-300 '
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative rounded-full overflow-hidden grid place-content-center aspect-square'>
				{node.image ? (
					<img
						src={node.image}
						alt={node.title}
						className='rounded-full object-cover'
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
						{node.subtitles[0].text}
					</span>
				</div>
			)}
		</div>
	)
}

export function ArtistNodeCompact({ node }: { node: LibraryItemBase }) {
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid items-center gap-2 p-2 rounded-md group hover:bg-neutral-800 cursor-pointer duration-300 '>
				<div className='flex gap-1 items-center truncate'>
					<span className='font-medium text-white truncate'>{node.title}</span>
					<span className='text-neutral-400 text-xs truncate'>
						- {node.subtitles[0].text}
					</span>
				</div>
			</div>
		</Link>
	)
}

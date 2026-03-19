import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { LibraryArtistItem } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { useLibraryStore } from '@/store/library.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { formatDistanceToNow } from 'date-fns'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

export default function ArtistNode({ node }: { node: LibraryArtistItem }) {
	const { setMusic } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()
	const { libraryMode } = useLayoutStore()

	if (['grid', 'grid-compact'].includes(mode))
		return <ArtistNodeGrid node={node} />
	if (mode === 'compact') return <ArtistNodeCompact node={node} />
	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300'>
				<div className='flex gap-3 items-center'>
					<div className='relative w-12 h-12 rounded-full overflow-hidden grid place-content-center shrink-0'>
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
							onClick={() => setMusic(node)}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
							<PlayIcon className='fill-white stroke-none' />
						</button>
					</div>

					<div className='flex flex-col truncate'>
						<span className='font-medium text-base text-white truncate'>
							{node.title}
						</span>
						<span className='text-white opacity-60 text-sm truncate'>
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
				</div>
				{libraryMode === 'expanded' && node.followedAt && (
					<p className='font-medium opacity-60 truncate group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.followedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

export function ArtistNodeGrid({ node }: { node: LibraryArtistItem }) {
	const { setMusic } = useMusicPlayer()
	const router = useRouter()
	const { mode } = useLibraryStore()
	return (
		<div
			className='grid gap-3 p-2 rounded-sm group hover:bg-subtle cursor-pointer duration-300 '
			onClick={() => router.push(`/${node.type}s/${node.id}`)}>
			<div className='relative'>
				{node.image ? (
					<img
						src={node.image}
						alt={node.title}
						className='rounded-full aspect-square object-cover'
					/>
				) : (
					<FileMusicIcon />
				)}
				<SpotifyButton
					buttonType='play'
					onClick={() => setMusic(node)}
					className='absolute z-10 opacity-0 group-hover:opacity-100 right-1 bottom-1 translate-y-5 group-hover:translate-y-0 duration-300 scale-85 hover:scale-90'
				/>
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
					<span className='text-white opacity-60 text-xs truncate'>
						{node.subtitles?.[0].text}
					</span>
				</div>
			)}
		</div>
	)
}

export function ArtistNodeCompact({ node }: { node: LibraryArtistItem }) {
	const { libraryMode } = useLayoutStore()

	return (
		<Link href={`/${node.type}s/${node.id}`}>
			<div className='grid grid-cols-[minmax(300px,3fr)_1fr_1fr] items-center gap-3 p-1.5 rounded-sm group hover:bg-subtle cursor-pointer duration-300'>
				<div className='flex gap-1 items-center truncate'>
					<img src={node.image} alt="" className='h-5 w-5 object-cover rounded-full mr-1' />
					{/* <UserIcon className='shrink-0 mr-1 text-spotify' size={20} /> */}
					<span className='font-medium text-white text-base leading-5 truncate'>
						{node.title}
					</span>
					<span className='text-white opacity-60 text-sm truncate'>
						- {node.subtitles?.[0].text}
					</span>
				</div>
				{libraryMode === 'expanded' && node.followedAt && (
					<p className='font-medium truncate opacity-60 group-hover:opacity-100 text-right'>
						{formatDistanceToNow(node.followedAt, {
							includeSeconds: true,
							addSuffix: true,
						})}
					</p>
				)}
			</div>
		</Link>
	)
}

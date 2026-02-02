import { useMusicPlayer } from '@/store/musicPlayer.store'
import { FileMusicIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import LibraryNodeContextMenu from './NodeContextMenus/PlaylistNodeContextMenu'

export default function LibraryNode({ id, image, title, subtitle, type }: any) {
	const { setMusic } = useMusicPlayer()

  if(type === 'track') return 
	return (
		<LibraryNodeContextMenu item={{ id, title }}>
			<Link href={`/${type}s/${id}`}>
				<div className='flex items-center gap-3 p-2 rounded-sm group hover:bg-neutral-800 cursor-pointer duration-300 '>
					<div className='relative w-12 h-12 shrink-0 grid place-content-center'>
						{image ? (
							<img src={image} alt={title} className='rounded-sm object-cover' />
						) : type === 'likedSongs' ? (
							<img src='/liked-songs.png' alt='' className='rounded-md' />
						) : (
							// <div className='bg-linear-to-br from-[#753ef7] via-[#6366f1] to-[#b5fde2] absolute inset-0 grid place-content-center rounded-sm '>
							// 	{/* <HeartIcon fill='white' stroke='none' size={25} /> */}
							// </div>
							<FileMusicIcon />
						)}
						<button
							onClick={() => setMusic(id)}
							className='absolute inset-0 z-10 grid place-content-center bg-black/60 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
							<PlayIcon className='fill-white stroke-none' />
						</button>
					</div>

					<div className='flex flex-col truncate'>
						<span className='font-medium text-base text-white truncate'>
							{title}
						</span>
						<span className='text-neutral-400 text-sm truncate'>
							{subtitle}
						</span>
					</div>
				</div>
			</Link>
		</LibraryNodeContextMenu>
	)
}

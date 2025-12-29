'use client'

import { IEntityType } from '@/interfaces/spotify'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { MusicIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SpotifyButton } from './ui/SpotifyButtons'

export type BrowseCardProps = {
	item:
		| {
				id: string
				type: IEntityType
				href?: string
				image?: string
				title: string
				titleHref?: string
				subtitles: {
					text: string
					href?: string
				}[]
		  }
		| null
		| undefined
	isFetching?: boolean,
}

export default function BrowseCard({ item, isFetching }: BrowseCardProps) {
	const { setMusicId } = useMusicPlayer()
	const router = useRouter()

	if (isFetching || !item) return <Skeleton />

	return (
		<div
			className={`p-3 rounded-md hover:bg-elevated cursor-pointer transition group/browseCard`}
			onClick={(e) => {
				if (!item.href || (e.target as HTMLElement).closest('a, button')) return
				router.push(item.href)
			}}>
			<div className='relative w-full aspect-square'>
				{item.image ? (
					<img
						src={item.image}
						alt={item.title}
						className='object-cover rounded-md'
					/>
				) : (
					<div className='bg-accent h-full grid place-content-center rounded-md'>
						<MusicIcon size={30} />
					</div>
				)}
				<div className='opacity-0 group-hover/browseCard:opacity-100 transition  translate-y-2 group-hover:translate-y-0 duration-300 absolute right-1 bottom-1'>
					<SpotifyButton buttonType='play' />
				</div>
			</div>

			<div className='mt-2'>
				<Link
					href={item.titleHref ?? '#'}
					className='font-medium text-sm text-white line-clamp-1'>
					{item.title}
				</Link>
				<div className='text-md line-clamp-1'>
					{item.subtitles &&
						item.subtitles.map((s, index) =>
							s.href ? (
								<Link
									key={index}
									className="text-sm line-clamp-1 hover:underline inline after:content-[','] last:after:content-['']"
									href={s.href ?? '#'}>
									{s.text}
								</Link>
							) : (
								<span className='opacity-60' key={index}>
									{s.text}
								</span>
							)
						)}
				</div>
			</div>
		</div>
	)
}

const Skeleton = () => {
	return (
		<div className='animate-pulse w-[200px] rounded p-3'>
			<div className='aspect-square bg-spotify/10 mb-2 rounded'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-3/4'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-2/4'></div>
		</div>
	)
}

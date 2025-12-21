'use client'

import { useMusicPlayer } from '@/store/musicPlayer'
import { MusicIcon } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { SpotifyButton } from './ui/SpotifyButtons'

type BrowseCardProps = {
	item: {
		id: string
		href?: string
		image: string
		title: string
		titleHref?: string
		subtitles: {
			text: string
			href?: string
		}[]
	}
}

export default function BrowseCard({
	item: { href, id, image, title, titleHref, subtitles },
}: BrowseCardProps) {
	// const { href, image, title, subtitle } = getCardData(item, type)

	const { setMusicId } = useMusicPlayer()
	const router = useRouter()

	return (
		<div
			className={`p-3 rounded hover:bg-elevated cursor-pointer transition cards`}
			onClick={(e) => {
				if (!href || e.target.closest('a, button')) return
				router.push(href)
			}}
			key={id}>
			<div className='relative w-full aspect-square'>
				{image ? (
					<img src={image} alt={title} className='object-cover rounded' />
				) : (
					<div className='bg-accent h-full grid place-content-center rounded'>
						<MusicIcon size={30} />
					</div>
				)}
				<div className='opacity-0 group-hover:opacity-100 transition  translate-y-1 group-hover:translate-y-0 duration-300 absolute right-1 bottom-1'>
					<SpotifyButton type='play' />
				</div>
			</div>

			<div className='mt-2'>
				<Link
					href={titleHref ?? '#'}
					className='font-medium text-base text-white line-clamp-2'>
					{title}
				</Link>
				<div className='text-sm line-clamp-1 flex gap-[1px]'>
					{subtitles &&
						subtitles.map((s, index) =>
							s.href ? (
								<Link
									key={index}
									className="text-sm line-clamp-1 hover:underline inline after:content-[','] last:after:content-['']"
									href={s.href ?? '#'}>
									{s.text}
								</Link>
							) : (
								<span className='opacity-60'>{s.text}</span>
							)
						)}
				</div>
			</div>
		</div>
	)
}

// function getCardData(item: any, type: string) {
// 	switch (type) {
// 		case 'album':
// 			return {
// 				href: `/albums/${item.id}`,
// 				image: item.images?.[0]?.url,
// 				title: item.name,
// 				subtitle: item.artists?.map((a: any) => a.name).join(', '),
// 			}

// 		case 'category':
// 			return {
// 				href: `/categories/${item.id}`,
// 				image: item.icons?.[0]?.url,
// 				title: item.name,
// 				subtitle: item.name,
// 			}

// 		case 'playlist':
// 			return {
// 				href: `/playlists/${item.id}`,
// 				image: item.images?.[0]?.url,
// 				title: item.name,
// 				subtitle: item.owner?.display_name || 'Playlist',
// 			}

// 		case 'artist':
// 			return {
// 				href: `/artists/${item.id}`,
// 				image: item.images?.[0]?.url,
// 				title: item.name,
// 				subtitle: 'Artist',
// 			}

// 		default:
// 			throw new Error(`Unsupported card type: ${type}`)
// 	}
// }

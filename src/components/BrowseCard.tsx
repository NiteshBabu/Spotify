'use client'

import { PlayIcon } from 'lucide-react'
import Link from 'next/link'

type BrowseCardProps = {
	item: {
		id: string
		href?: string
		image: string
		title: string
		subtitle: string
	}
}

export default function BrowseCard({
	item: { href, id, image, title, subtitle },
}: BrowseCardProps) {
	// const { href, image, title, subtitle } = getCardData(item, type)
	return (
		<Link href={href ?? '#'} className='group' key={id + title}>
			<div
				className={`bg-[#141414] p-3 rounded hover:bg-[#1b1b1b] cursor-pointer transition w-full aspect-square `}>
				<div className='relative'>
					<img src={image} alt={title} className='object-cover rounded' />
					<div className='opacity-0 group-hover:opacity-100 transition  translate-y-1 group-hover:translate-y-0 duration-300 absolute right-1 bottom-1'>
						<button className='bg-spotify hover:scale-105 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'>
							<PlayIcon fill='#000' stroke='none' />
						</button>
					</div>
				</div>

				<div className='mt-2'>
					<div className='font-medium text-white line-clamp-2'>{title}</div>
					{subtitle && (
						<div className='text-sm font-semibold text-gray-400'>
							{subtitle}
						</div>
					)}
				</div>
			</div>
		</Link>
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

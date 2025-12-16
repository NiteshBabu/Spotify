'use client'

import { useFeatured } from '@/hooks/useSpotify'
import { PlayIcon } from 'lucide-react'
import Link from 'next/link'

function Featured() {
	const { data: featured, isFetching } = useFeatured()
	return (
		<div className=''>
			<div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
				{isFetching &&
					Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} />)}
				{featured?.map((album) => (
					<Link
						key={album.id}
						href={`/albums/${album.id}`}
						className='group flex items-center gap-4 bg-[#303030] hover:bg-[#3a3a3a] transition rounded-md h-20'>
						<img
							src={album.image}
							alt={album.title}
							className='h-full rounded object-cover'
						/>

						<div className='flex-1 text-base font-secondary line-clamp-2'>{album.title}</div>

						<div className='opacity-0 group-hover:opacity-100 transition px-4 translate-y-1 group-hover:translate-y-0 duration-300'>
							<button className='bg-spotify hover:scale-105 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'>
								<PlayIcon fill='#000' stroke='none' />
							</button>
						</div>
					</Link>
				))}
			</div>
		</div>
	)
}

export default Featured

const Skeleton = () => {
	return <div className='bg-spotify/10 animate-pulse rounded h-20'></div>
}

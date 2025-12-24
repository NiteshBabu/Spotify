'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { playlistsQuery } from '@/hooks/queries'
import Link from 'next/link'

function Featured() {
	const { data: featured, isFetching } = playlistsQuery.useFeatured()
	return (
		<div className='grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4'>
			{!isFetching
				? featured?.map((album) => (
						<Link
							key={album.id}
							href={`/albums/${album.id}`}
							className='group flex items-center gap-4 bg-[#303030] hover:bg-[#3a3a3a] transition rounded-md h-16'>
							<img
								src={album.image}
								alt={album.title}
								className='h-full rounded object-cover'
							/>

							<div className='flex-1 text-sm font-extrabold line-clamp-2 text-white'>
								{album.title}
							</div>
							<div className='opacity-0 group-hover:opacity-100 transition px-4 translate-y-1 group-hover:translate-y-0 duration-300'>
								<SpotifyButton type='play' />
							</div>
						</Link>
				  ))
				: Array.from({ length: 8 }).map((_, index) => <Skeleton key={index} />)}
		</div>
	)
}

export default Featured

const Skeleton = () => {
	return <div className='bg-spotify/10 animate-pulse rounded h-20'></div>
}

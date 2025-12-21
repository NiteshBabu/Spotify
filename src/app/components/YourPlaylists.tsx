'use client'

import BrowseCard from '@/components/BrowseCard'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getPlaylists } from '@/lib/user.action'
import { useQuery } from '@tanstack/react-query'

function YourPlaylists() {
	const { data: playlists, isFetching } = useQuery({
		queryFn: getPlaylists,
		queryKey: ['spotify', 'playlists'],
		select: (d) => d.map((p) => parseSpotifyItem({ ...p, type: 'playlist' })),
	})
	console.log(playlists)
	return (
		<div className=''>
			<h2 className='text-2xl font-bold mb-2'>Your Playlists</h2>
			<div className='grid grid-flow-col auto-cols-[150px] md:auto-cols-[200px] overflow-x-auto -ml-2.5'>
				{!isFetching ? (
					playlists?.map((p: any, index: number) => (
						<BrowseCard
							key={index}
							item={{
								id: p.id,
								title: p.title,
								subtitles: p.subtitles,
								href: `/playlists/${p.id}`,
								image: p.image,
							}}
						/>
					))
				) : (
					<Skeleton />
				)}
			</div>
		</div>
	)
}

export default YourPlaylists

const Skeleton = () => {
	return Array.from({ length: 10 }).map((_, index) => (
		<div className='animate-pulse w-[200px] rounded p-3' key={index}>
			<div className='aspect-square bg-spotify/10 mb-2 rounded'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-3/4'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-2/4'></div>
		</div>
	))
}

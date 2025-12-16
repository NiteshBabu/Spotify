'use client'

import BrowseCard from '@/components/BrowseCard'
import { useNewReleases } from '@/hooks/useSpotify'

function NewReleases() {
	const { data: newReleases, isFetching } = useNewReleases()

	return (
		<div className=''>
			<h2 className='text-2xl font-bold mb-2'>New Releases</h2>
			<div className='grid grid-flow-col auto-cols-[150px] md:auto-cols-[200px] overflow-x-auto -ml-2.5'>
				{isFetching &&
					Array.from({ length: 10 }).map((_, index) => (
						<Skeleton key={index} />
					))}
				{newReleases?.map((item: any) => (
					<BrowseCard item={item} key={item.id} />
				))}
			</div>
		</div>
	)
}

export default NewReleases

const Skeleton = () => {
	return (
		<div className='animate-pulse w-[200px] rounded p-3'>
			<div className='aspect-square bg-spotify/10 mb-2 rounded'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-3/4'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded w-2/4'></div>
		</div>
	)
}

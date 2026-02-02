'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { playlistsQuery } from '@/hooks/queries'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'

function Categories() {
	const { data: categories, isFetching } = playlistsQuery.useCategories()

	const items: (LibraryItemBase | { type: 'skeleton' } | null)[] = isFetching
		? Array.from({ length: 10 }, () => ({ type: 'skeleton' }))
		: categories ?? []

	return (<>
		<h2 className='text-2xl font-bold mb-2'>Categories (Coming Soon)</h2>
		<HorizontalScroller>
			{items.map((item, index) =>
				item?.type === 'skeleton' ? (
					<BrowseCard item={null} key={`skeleton-${index}`} />
				) : (
					<div className="opacity-50 pointer-events-none" key={item?.id}>

						<BrowseCard item={item} isFetching={isFetching} />
					</div>
				)
			)}
		</HorizontalScroller>
	</>
	)
}

export default Categories

const Skeleton = () => {
	return (
		<div className='animate-pulse w-200px] rounded-sm p-3'>
			<div className='aspect-square bg-spotify/10 mb-2 rounded-md'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded-sm w-3/4'></div>
			<div className='h-4 bg-spotify/10 mb-1 rounded-sm w-2/4'></div>
		</div>
	)
}

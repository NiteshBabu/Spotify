'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import { playlistsQuery } from '@/hooks/queries'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'

function NewReleases() {
	const { data: newReleases, isPending } = playlistsQuery.useNewReleases()

	const items: (LibraryItemBase | { type: 'skeleton' } | null)[] = isPending
		? Array.from({ length: 10 }, () => ({
				type: 'skeleton',
			}))
		: (newReleases ?? [])

	return (
		<div className='relative group'>
			<SkeletonWrapper isFetching={isPending} className='w-[40ch]'>
				<h2 className='text-2xl font-bold mb-2'>New Releases</h2>
			</SkeletonWrapper>
			<HorizontalScroller>
				{items.map((item, index) =>
					item?.type === 'skeleton' ? (
						<BrowseCard item={null} key={`skeleton-${index}`} />
					) : (
						<BrowseCard item={item} key={item?.id} isFetching={isPending} />
					),
				)}
			</HorizontalScroller>
		</div>
	)
}

export default NewReleases

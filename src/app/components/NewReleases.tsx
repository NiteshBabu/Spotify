'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { useNewReleases } from '@/hooks/useSpotify'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'

function NewReleases() {
	const { data: newReleases, isFetching } = useNewReleases()

	const items: (LibraryItemBase | undefined | null)[] = isFetching
		? Array.from({ length: 10 }, () => undefined)
		: newReleases ?? []

	return (
		<div className='relative group'>
			<h2 className='text-2xl font-bold mb-2'>New Releases</h2>

			<HorizontalScroller>
				{items.map((item, index) => (
					<BrowseCard item={item} key={index} isFetching={isFetching} />
				))}
			</HorizontalScroller>
		</div>
	)
}

export default NewReleases

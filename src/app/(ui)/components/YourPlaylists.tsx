'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import { useMyPlaylists } from '@/hooks/queries/playlists'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'

function YourPlaylists() {
	const { data: playlists, isPending } = useMyPlaylists()
	const { isLoaded, isSignedIn } = useUser()
	if (!isLoaded || !isSignedIn) return null

	const items: (LibraryItemBase | undefined | null)[] = isPending
		? Array.from({ length: 10 }, () => undefined)
		: (playlists ?? [])

	if (!isPending && items.length === 0) return null

	return (
		<div>
			<SkeletonWrapper isFetching={isPending} className='w-[40ch]'>
				<h2 className='text-2xl font-bold mb-2'>Your Playlists</h2>
			</SkeletonWrapper>
			<HorizontalScroller>
				{items.map(
					(item) =>
						item && (
							<BrowseCard item={item} isFetching={isPending} key={item.id} />
						),
				)}
			</HorizontalScroller>
		</div>
	)
}

export default YourPlaylists

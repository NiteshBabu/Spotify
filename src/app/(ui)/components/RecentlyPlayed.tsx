'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import { tracksQuery } from '@/hooks/queries'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'

export interface RecentlyPlayed {
	trackSnapshot: LibraryItemBase & { type: 'track' }
	userId: string
	trackId: string
	playedAt: Date
	type: 'node'
}

function RecentlyPlayed() {
	const { data: tracks, isPending } = tracksQuery.useRecentlyPlayed()
	const { isLoaded, isSignedIn } = useUser()

	if (!isSignedIn){ 
		console.log(isLoaded, isSignedIn)
		return null
	}

	const items: (RecentlyPlayed | { type: 'skeleton' })[] = isPending
		? Array.from({ length: 10 }, () => ({ type: 'skeleton' }) as const)
		: tracks
			? tracks.map((t) => ({ ...t, type: 'node' }) as const)
			: []

	if (!isPending && items.length === 0) return null

	return (
		<div>
			<SkeletonWrapper isFetching={isPending} className='w-[40ch]'>
				<h2 className='text-2xl font-bold mb-2'>Recently Played</h2>
			</SkeletonWrapper>

			<HorizontalScroller>
				{items.map((item, index) =>
					item.type === 'skeleton' ? (
						<BrowseCard key={`skeleton-${index}`} item={null} />
					) : (
						<BrowseCard key={item.trackSnapshot.id} item={item.trackSnapshot} isFetching={isPending} />
					),
				)}
			</HorizontalScroller>
		</div>
	)
}

export default RecentlyPlayed

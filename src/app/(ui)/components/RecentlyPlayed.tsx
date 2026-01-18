'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { tracksQuery } from '@/hooks/queries'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'
import TrackNodeContextMenu from './Library/components/NodeContextMenus/TrackNodeContextMenu'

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

	if (!isLoaded || !isSignedIn) return null

	const items: (RecentlyPlayed | { type: 'skeleton' })[] = isPending
		? Array.from({ length: 10 }, () => ({ type: 'skeleton' } as const))
		: tracks
		? tracks.map((t) => ({ ...t, type: 'node' } as const))
		: []

	return (
		<div>
			<h2 className='text-2xl font-bold mb-2'>Recently Played</h2>
			<HorizontalScroller>
				{items.map((item, index) =>
					item?.type === 'skeleton' ? (
						<BrowseCard item={null} key={`skeleton-${index}`} />
					) : (
						<TrackNodeContextMenu
							item={item.trackSnapshot}
							key={item?.trackSnapshot.id}>
							<BrowseCard item={item?.trackSnapshot} isFetching={isPending} />
						</TrackNodeContextMenu>
					)
				)}
			</HorizontalScroller>
		</div>
	)
}

export default RecentlyPlayed

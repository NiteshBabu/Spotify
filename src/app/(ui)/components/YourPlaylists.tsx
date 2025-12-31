'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { useMyPlaylists } from '@/hooks/queries/playlists'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useUser } from '@clerk/nextjs'
import PlaylistNodeContextMenu from './Library/components/NodeContextMenus/PlaylistNodeContextMenu'

function YourPlaylists() {
	const { isSignedIn, isLoaded } = useUser()

	const { data: playlists, isFetching } = useMyPlaylists()

	if (!isSignedIn || !isLoaded) return null

	const items: (LibraryItemBase | undefined | null)[] = isFetching
		? Array.from({ length: 10 }, () => undefined)
		: playlists ?? []

	return (
		<div className=''>
			<h2 className='text-2xl font-bold mb-2'>Your Playlists</h2>
			<HorizontalScroller>
				{items.map((item, index) => (
					<PlaylistNodeContextMenu item={item} key={index}>
						<BrowseCard item={item} isFetching={isFetching} />
					</PlaylistNodeContextMenu>
				))}
			</HorizontalScroller>
		</div>
	)
}

export default YourPlaylists

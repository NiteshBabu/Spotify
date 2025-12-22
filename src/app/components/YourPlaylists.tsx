'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IPlaylist } from '@/interfaces/playlists'
import { LibraryItemBase, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getPlaylists } from '@/lib/user.action'
import { useQuery } from '@tanstack/react-query'

function YourPlaylists() {
	const { data: playlists, isFetching } = useQuery({
		queryFn: getPlaylists,
		queryKey: ['spotify', 'playlists'],
		select: (d): LibraryItemBase[] =>
			d.map((p: IPlaylist) => parseSpotifyItem({ ...p, type: 'playlist' })),
	})

	const items: (LibraryItemBase | undefined | null)[] = isFetching
		? Array.from({ length: 10 }, () => undefined)
		: playlists ?? []

	return (
		<div className=''>
			<h2 className='text-2xl font-bold mb-2'>Your Playlists</h2>
			<HorizontalScroller>
				{items.map((item, index) => (
					<BrowseCard item={item} key={index} isFetching={isFetching} />
				))}
			</HorizontalScroller>
		</div>
	)
}

export default YourPlaylists
;('[;]')

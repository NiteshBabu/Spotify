import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory.store'

function Albums({
	albums,
}: {
	albums?: {
		items: IAlbum[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		albums && (
			<section>
				<h2 className='text-2xl font-bold mb-4'>Albums</h2>
				<HorizontalScroller>
					{albums.items.slice(0, 8).map((album, index) => (
						<div onClick={() => pushSearchHistory(album)} key={index}>
							<BrowseCard item={parseSpotifyItem(album)} />
						</div>
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Albums

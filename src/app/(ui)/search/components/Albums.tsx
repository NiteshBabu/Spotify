import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'

function Albums({
	albums,
}: {
	albums?: {
		items: IAlbum[]
	}
}) {
	return (
		albums && (
			<section>
				<h2 className='text-2xl font-bold mb-2 md:mb-4'>Albums</h2>
				<HorizontalScroller>
					{albums.items.slice(0, 8).map((album) => (
						<BrowseCard key={album.id} item={parseSpotifyItem(album)} updateSearchHistory />
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Albums

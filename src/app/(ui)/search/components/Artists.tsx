import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'

function Artists({
	artists,
}: {
	artists?: {
		items: IArtist[]
	}
}) {
	return (
		artists && (
			<section>
				<h2 className='text-2xl font-bold mb-2 md:mb-4'>Artists</h2>
				<HorizontalScroller>
					{artists.items.slice(0, 8).map((artist) => (
						<BrowseCard key={artist.id} item={parseSpotifyItem(artist)} updateSearchHistory />
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Artists

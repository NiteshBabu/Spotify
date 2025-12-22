import BrowseCard from '@/components/BrowseCard'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory'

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
				<div className='grid grid-flow-col auto-cols-[200px] overflow-x-auto'>
					{albums.items.slice(0, 8).map((album, index) => (
						<BrowseCard
							key={index}
							item={parseSpotifyItem(album)}
							onClick={pushSearchHistory(album)}
						/>
					))}
				</div>
			</section>
		)
	)
}

export default Albums

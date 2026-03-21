import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IPlaylist } from '@/interfaces/playlists'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'

function Playlists({ playlists }: { playlists?: IPlaylist[] }) {
	return (
		playlists && (
			<section>
				<h2 className='text-2xl font-bold mb-2 md:mb-4'>Playlists</h2>
				<HorizontalScroller>
					{playlists.slice(0, 8).map((playlist) => (
						<BrowseCard key={playlist.id} item={parseSpotifyItem(playlist)} updateSearchHistory />
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Playlists

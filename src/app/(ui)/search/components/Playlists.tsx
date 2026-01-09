import HorizontalScroller from '@/components/HorizontalScroller'
import { IPlaylist } from '@/interfaces/playlists'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory.store'
import Link from 'next/link'

function Playlists({ playlists }: { playlists?: IPlaylist[] }) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		playlists && (
			<section>
				<h2 className='text-2xl font-bold mb-4'>Playlists</h2>
				<HorizontalScroller>
					{playlists.slice(0, 8).map((playlist, index) => (
						<Link
							href={`/playlists/${playlist.id}`}
							className='cursor-pointer'
							key={index}>
							<div
								className='grid gap-1 hover:bg-elevated rounded p-2 place-content-center'
								onClick={() => pushSearchHistory(parseSpotifyItem(playlist))}>
								<img
									src={playlist.images?.[0]?.url}
									className='w-44 h-44 rounded-full'
								/>
								<p className='font-semibold line-clamp-1'>{playlist.name}</p>
								<p className='text-base font-semibold capitalize opacity-60'>
									{playlist.type}
								</p>
							</div>
						</Link>
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Playlists

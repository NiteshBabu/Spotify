import HorizontalScroller from '@/components/HorizontalScroller'
import { IArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory.store'
import Link from 'next/link'

function Artists({
	artists,
}: {
	artists?: {
		items: IArtist[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		artists && (
			<section>
				<h2 className='text-2xl font-bold mb-4'>Artists</h2>
				<HorizontalScroller>
					{artists.items.slice(0, 8).map((artist, index) => (
						<Link
							href={`/artists/${artist.id}`}
							className='cursor-pointer'
							key={index}>
							<div
								className='grid gap-1 hover:bg-elevated rounded p-2 place-content-center'
								onClick={() => pushSearchHistory(parseSpotifyItem(artist))}>
								<img
									src={artist.images?.[0]?.url}
									className='w-44 h-44 rounded-full'
								/>
								<p className='font-semibold'>{artist.name}</p>
								<p className='text-base font-semibold capitalize opacity-60'>
									{artist.type}
								</p>
							</div>
						</Link>
					))}
				</HorizontalScroller>
			</section>
		)
	)
}

export default Artists

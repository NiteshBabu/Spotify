import { IArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory'
import Link from 'next/link'

function Artists({
	artists,
}: {
	artists: {
		items: IArtist[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		artists && (
			<div className=''>
				{artists && (
					<>
						<h2 className='text-2xl font-bold mb-4'>Artists</h2>
						<div className='grid grid-flow-col auto-cols-[200px] overflow-x-auto'>
							{artists.items.slice(0, 8).map((artist) => (
								<Link
									href={`/artists/${artist.id}`}
									className='cursor-pointer'
									key={artist.id}>
									<div
										className='grid gap-1 hover:bg-elevatedrounded p-2 place-content-center'
										onClick={() => pushSearchHistory(parseSpotifyItem(artist))}
										key={artist.id}>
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
						</div>
					</>
				)}
			</div>
		)
	)
}

export default Artists

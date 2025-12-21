import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory'
import Link from 'next/link'

function Albums({
	albums,
}: {
	albums: {
		items: IAlbum[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		albums && (
			<div className=''>
				{albums && (
					<>
						<h2 className='text-2xl font-bold mb-4'>Albums</h2>
						<div className='grid grid-cols-[repeat(auto-fit,minmax(180px,1fr))]'>
							{albums.items.slice(0, 8).map((album) => (
								<Link
									href={`/albums/${album.id}`}
									className='cursor-pointer'
									key={album.id}>
									<div
										className='grid gap-2 hover:bg-[#222] rounded p-2 py-3 h-full content-start'
										onClick={() => pushSearchHistory(parseSpotifyItem(album))}
										key={album.id}>
										<img
											src={album.images?.[0].url}
											className='w-45 h-45 rounded m-auto'
										/>
										<p className='font-semibold text-center'>{album.name}</p>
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

export default Albums

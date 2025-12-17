import { ITrack } from '@/interfaces/track'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useSearchHistory } from '@/store/searchHistory'
import { formatDurationHuman } from '@/utils'
import Link from 'next/link'

function Songs({
	tracks,
}: {
	tracks: {
		items: ITrack[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	return (
		tracks && (
			<>
				<h2 className='text-3xl font-bold mb-4'>Songs</h2>
				<div className='flex flex-col gap-3 justify-center'>
					{tracks?.items.slice(0, 4).map((track) => (
						<Link href={`tracks/${track.id}`} key={track.id}>
							<div
								className='flex items-center gap-3  hover:bg-[#222] rounded-md'
								onClick={() => pushSearchHistory(parseSpotifyItem(track))}
								key={track.id}>
								<img
									src={track.album.images?.[0].url}
									className='w-13 h-13 rounded'
								/>
								<div>
									<p className='font-semibold'>{track.name}</p>
									<p className='text-sm opacity-60'>{track.artists[0].name}</p>
								</div>
								<p className='ml-auto opacity-60 px-5'>
									{formatDurationHuman(track.duration_ms, 'short')}
								</p>
							</div>
						</Link>
					))}
				</div>
			</>
		)
	)
}

export default Songs

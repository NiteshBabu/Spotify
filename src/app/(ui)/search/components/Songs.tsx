import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { tracksQuery } from '@/hooks/queries'
import { ITrack } from '@/interfaces/track'
import { LibraryTrackItem, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useSearchHistory } from '@/store/searchHistory.store'
import { PlayIcon } from 'lucide-react'
import Link from 'next/link'

function Songs({
	tracks,
}: {
	tracks: {
		items: (ITrack & LibraryTrackItem)[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	const { setMusic } = useMusicPlayer()

	const { data: liked } = tracksQuery.useLikedSongs()

	return (
		tracks && (
			<>
				<h2 className='text-2xl font-bold mb-3'>Songs</h2>
				<div className='flex flex-col gap-3 justify-center'>
					{tracks?.items.slice(0, 4).map((track) => (
						<div
							className='flex items-center gap-3 hover:bg-subtle rounded-md group'
							key={track.id}>
							<div className='relative w-13 h-13 shrink-0'>
								<img
									src={track.album.images?.[0].url}
									alt={track.name}
									className='rounded object-cover'
								/>
								<button
									onClick={() => setMusic(track)}
									className='absolute inset-0 z-10 grid place-content-center bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
									<PlayIcon className='fill-white stroke-none' />
								</button>
							</div>
							<div>
								<Link
									href={`tracks/${track.id}`}
									onClick={() => pushSearchHistory(parseSpotifyItem(track))}
									className='hover:underline text-white'>
									<p className=''>{track.name}</p>
								</Link>
								{track.artists.map((item, index) => (
									<Link
										className='text-sm comma hover:underline'
										href={`/artist/${item.id}`}
										key={index}>
										{item.name}
									</Link>
								))}
							</div>
							<div className='ml-auto grid grid-cols-2 w-30'>
								{liked && (
									<LikeUnlikeButton
										track={track}
										isLiked={Boolean(track.likedAt)}
									/>
								)}
								<p className='opacity-60 px-5'>
									{formatDurationHuman(track.duration_ms, 'short')}
								</p>
							</div>
						</div>
					))}
				</div>
			</>
		)
	)
}

export default Songs

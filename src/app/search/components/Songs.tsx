import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { ITrack } from '@/interfaces/track'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getLikedSongs } from '@/lib/user.action'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer'
import { useSearchHistory } from '@/store/searchHistory'
import { useQuery } from '@tanstack/react-query'
import { PlayIcon } from 'lucide-react'
import Link from 'next/link'

function Songs({
	tracks,
}: {
	tracks: {
		items: ITrack[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	const { setMusicId } = useMusicPlayer()

	const { data: liked } = useQuery({
		queryFn: getLikedSongs,
		queryKey: ['spotify', 'liked-songs'],
	})

	return (
		tracks && (
			<>
				<h2 className='text-2xl font-bold mb-3'>Songs</h2>
				<div className='flex flex-col gap-3 justify-center'>
					{tracks?.items.slice(0, 4).map((track) => (
						<div
							className='flex items-center gap-3 hover:bg-[#222] rounded-md'
							onClick={() => pushSearchHistory(parseSpotifyItem(track))}
							key={track.id}>
							<div className='relative w-13 h-13 shrink-0'>
								<img
									src={track.album.images?.[0].url}
									alt={track.name}
									className='rounded object-cover'
								/>
								<button
									onClick={() => setMusicId(track.id)}
									className='absolute inset-0 z-10 grid place-content-center bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
									<PlayIcon className='fill-white stroke-none' />
								</button>
							</div>
							<div>
								<Link href={`tracks/${track.id}`} className='hover:underline'>
									<p className='font-semibold'>{track.name}</p>
								</Link>
								<p className='text-sm opacity-60'>{track.artists[0].name}</p>
							</div>
							<div className='ml-auto grid grid-cols-2 w-30'>
								<LikeUnlikeButton
									trackId={track.id}
									liked={liked?.includes(track.id)}
								/>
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

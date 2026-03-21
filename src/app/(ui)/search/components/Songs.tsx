import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { tracksQuery } from '@/hooks/queries'
import { ITrack } from '@/interfaces/track'
import {
	LibraryItemBase,
	parseSpotifyItem
} from '@/lib/parseSpotifyItems'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useSearchHistory } from '@/store/searchHistory.store'
import { EllipsisIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useMemo } from 'react'
import TrackNodeContextMenu from '../../components/Library/components/NodeContextMenus/TrackNodeContextMenu'

function Songs({
	tracks,
}: {
	tracks: {
		items: (ITrack & LibraryItemBase & { type: 'track' })[]
	}
}) {
	const { push: pushSearchHistory } = useSearchHistory()
	const { setMusic } = useMusicPlayer()

	const { data: likedSongs } = tracksQuery.useLikedSongs()
	const likedSongsMap = useMemo(
		() => new Map(likedSongs?.map((l) => [l.trackId, l.likedAt])),
		[likedSongs]
	)
	return (
		tracks && (
			<>
				<h2 className='text-2xl font-bold mb-3'>Songs</h2>
				<div className='flex flex-col justify-center'>
					{tracks?.items.slice(0, 4).map((track) => (
						<TrackNodeContextMenu
							item={{ ...track, likedAt: likedSongsMap.get(track.id) }} key={track.id}>
							<div
								className='flex items-center gap-3 hover:bg-subtle rounded-sm group p-2'
							>
								<div className='relative w-10 h-10 shrink-0'>
									<img
										src={track.album.images?.[0].url || "https://placehold.co/10"}
										alt={track.name}
										className='rounded-sm object-cover'									referrerPolicy='no-referrer'									/>
									<button
										onClick={() => setMusic(track)}
										className='absolute inset-0 z-10 grid place-content-center bg-black/50 opacity-0 group-hover:opacity-100 cursor-pointer hover:scale-110'>
										<PlayIcon className='fill-white stroke-none' />
									</button>
								</div>
								<div className='max-w-[18ch] md:max-w-[45ch]'>
									<Link
										href={`tracks/${track.id}`}
										onClick={() => pushSearchHistory(parseSpotifyItem(track))}
										className='hover:underline text-white line-clamp-1'>
										<p className=''>{track.name}</p>
									</Link>
								{track.artists.map((item) => (
									<Link
										className='opacity-80 text-sm comma hover:underline hover:opacity-100 line-clamp-1'
										href={`/artists/${item.id}`}
										key={item.id}>
											{item.name}
										</Link>
									))}
								</div>
								<div className='ml-auto grid grid-cols-3'>
									{likedSongsMap && (
										<LikeUnlikeButton
											track={track}
											isLiked={likedSongsMap.has(track.id)}
										/>
									)}
									<p className='opacity-60 w-10 text-sm'>
										{formatDurationHuman(track.duration_ms, 'short')}
									</p>
									<TrackNodeContextMenu
										item={{ ...track, likedAt: likedSongsMap.get(track.id) }}
										dropdown>
										<EllipsisIcon className='cursor-pointer md:opacity-0 group-hover:opacity-60 hover:opacity-100' />
									</TrackNodeContextMenu>
								</div>
							</div>
						</TrackNodeContextMenu>
					))}
				</div>
			</>
		)
	)
}

export default Songs

import { formatDurationHuman } from '@/lib/utils'
import Link from 'next/link'
import { PlaylistItem } from './PlaylistEditor'

export const LikedPlaylistTop = ({
	playlistItem: { playlist, tracks, user },
}: {
	playlistItem: PlaylistItem
}) => {
	return (
		<div className='flex gap-6'>
			<div className='h-52 w-52 bg-subtle shadow-2xl rounded-md overflow-hidden flex items-center justify-center text-sm group'>
				<img src='/liked-songs.png' alt='' />
			</div>

			<div className='flex flex-col gap-2 justify-end'>
				<span className='text-xs uppercase opacity-60'>Playlist</span>
				<h1 className='text-7xl font-bold'>Liked Songs</h1>

				<div className='flex gap-2 items-baseline'>
					<Link href='/profile' className='hover:underline w-[15ch] truncate'>
						{user?.username ?? user?.email}
					</Link>
					<p className='opacity-60 text-sm'>
						{tracks.length <= 1
							? `${tracks.length} song`
							: `${tracks.length} songs`}
						,{' '}
						{formatDurationHuman(
							tracks.reduce(
								(totalDuration, track) => totalDuration + track.duration_ms,
								0
							) ?? 0
						)}
					</p>
				</div>
			</div>
		</div>
	)
}

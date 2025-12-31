import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { formatDurationHuman } from '@/lib/utils'
import { MenuIcon, ShuffleIcon } from 'lucide-react'
import { FollowUnfollow } from './FollowUnfollowToggle'
import { PlaylistItem } from './PlaylistEditor'

export const ExternalPlaylistTop = async ({
	playlistItem: { playlist, tracks, user },
}: {
	playlistItem: PlaylistItem
}) => {
	return (
		<div className='grid gap-8'>
			<div className='flex gap-6'>
				<div className='w-52 bg-subtle shadow-2xl rounded-md flex items-center justify-center text-sm group aspect-square overflow-hidden'>
					<img
						src={playlist.image}
						alt='playlist image'
						className='object-cover w-full h-full'
					/>
				</div>

				<div className='flex flex-col gap-2 justify-end'>
					<span className='text-xs uppercase opacity-60'>Public Playlist</span>
					<h1 className='text-5xl font-bold'>{playlist.title}</h1>

					<div className='flex gap-2 items-baseline'>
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
			<div className='flex gap-5'>
				<SpotifyButton buttonType='play' />
				<button>
					<ShuffleIcon size={30} />
				</button>
				<FollowUnfollow playlist={playlist} />
				<button>
					<MenuIcon size={30} />
				</button>
			</div>
		</div>
	)
}

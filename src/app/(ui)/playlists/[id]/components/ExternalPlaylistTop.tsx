'use client'

import PlaylistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/PlaylistNodeContextMenu'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { EllipsisIcon, ShuffleIcon } from 'lucide-react'
import { FollowUnfollow } from './FollowUnfollowToggle'
import { PlaylistItem } from './PlaylistEditor'

export const ExternalPlaylistTop = ({
	playlistItem: { playlist, color, tracks, user },
}: {
	playlistItem: PlaylistItem & { color: { hex: string } }
}) => {
	const { setMusic } = useMusicPlayer()

	const handleShuffle = () => {
		if (tracks && tracks.length > 0) {
			const randomIndex = Math.floor(Math.random() * tracks.length)
			const randomTrack = tracks[randomIndex]
			setMusic(randomTrack as any)
		}
	}

	return (
		<>
			<div className='relative z-10'>
				<div className='flex gap-6 p-5 pt-10'>
					<div className='w-60 h-60 shadow-[0_8px_8px_rgba(0,0,0,.3)] rounded-sm flex items-center justify-center group aspect-square overflow-hidden'>
						<img
							src={playlist.image}
							alt='playlist image'
							className='object-cover w-full h-full'
						/>
					</div>

					<div className='flex flex-col gap-2 justify-end'>
						<span className='text-xs'>Public Playlist</span>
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
										0,
									) ?? 0,
								)}
							</p>
						</div>
					</div>
				</div>

				<div className='flex gap-5 items-center px-5 pt-5 sticky top-40 z-10'>
					<SpotifyButton buttonType='play' onClick={() => setMusic(playlist)} />
					<button onClick={handleShuffle} className='hover:scale-105 transition-transform cursor-pointer'>
						<ShuffleIcon size={30} className='opacity-60 hover:opacity-100' />
					</button>
					<FollowUnfollow playlist={playlist} />
					<PlaylistNodeContextMenu item={playlist} dropdown>
						<EllipsisIcon size={30} />
					</PlaylistNodeContextMenu>
				</div>
			</div>
			<div
				className='bg-linear-180 to-transparent inset top-0 left-0 absolute w-full h-130'
				style={
					{
						'--tw-gradient-from': color.hex,
					} as React.CSSProperties
				}></div>
		</>
	)
}

'use client'

import PlaylistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/PlaylistNodeContextMenu'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { EllipsisIcon, ShuffleIcon } from 'lucide-react'
import Link from 'next/link'
import { PlaylistItem } from './PlaylistEditor'

export const LikedPlaylistTop = ({
	playlistItem: { playlist, tracks, user },
}: {
	playlistItem: PlaylistItem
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
					<div className='h-60 w-60 shadow-[0_8px_8px_rgba(0,0,0,.3)] rounded-sm overflow-hidden flex items-center justify-center'>
						<img src='/liked-songs.png' alt='heart icon or liked songs' />
					</div>

					<div className='flex flex-col gap-2 justify-end'>
						<span className='text-xs'>Playlist</span>
						<h1 className='text-8xl font-extrabold font-secondary'>
							Liked Songs
						</h1>

						<div className='flex gap-2 items-baseline'>
							<Link
								href='/profile'
								className='hover:underline w-[15ch] truncate text-white font-bold'>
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
				<div className='flex gap-5 items-center border-t border-black/10 p-5'>
					<SpotifyButton buttonType='play' onClick={() => setMusic(playlist)} />
					<button onClick={handleShuffle} className='hover:scale-105 transition-transform cursor-pointer'>
						<ShuffleIcon size={30} className='opacity-60 hover:opacity-100' />
					</button>
					<PlaylistNodeContextMenu item={playlist} dropdown>
						<EllipsisIcon size={30} />
					</PlaylistNodeContextMenu>
				</div>
			</div>
			<div className='bg-linear-180 from-[#5930ca] to-transparent inset top-0 left-0 absolute w-full h-130'></div>
		</>
	)
}

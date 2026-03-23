'use client'

import PlaylistNodeContextMenu from '@/app/(ui)/components/Library/components/NodeContextMenus/PlaylistNodeContextMenu'
import { ShuffleIcon } from '@/components/icons'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { formatDurationHuman } from '@/lib/utils'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { EllipsisIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'
import { PlaylistItem } from './PlaylistEditor'

export const LikedPlaylistTop = ({
	playlistItem: { playlist, tracks, user },
}: {
	playlistItem: PlaylistItem
}) => {
	const { setMusic } = useMusicPlayer()
	const sentinelRef = useRef<HTMLDivElement>(null)
	const [isSticky, setIsSticky] = useState(false)

	useEffect(() => {
		const observer = new IntersectionObserver(
			([entry]) => {
				setIsSticky(!entry.isIntersecting)
			},
			{ threshold: 0 }
		)

		if (sentinelRef.current) {
			observer.observe(sentinelRef.current)
		}

		return () => {
			if (sentinelRef.current) {
				observer.unobserve(sentinelRef.current)
			}
		}
	}, [])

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
				<div className='grid md:flex gap-4 md:gap-6 px-4 md:px-5 pt-6 md:pt-10'>
					<div className='h-60 w-60 justify-self-center shadow-[0_8px_8px_rgba(0,0,0,.3)] rounded-sm overflow-hidden flex items-center justify-center'>
						<img src='/liked-songs.png' alt='heart icon or liked songs' />
					</div>

					<div className='flex flex-col gap-1 md:gap-2 justify-end'>
						<span className='text-xs'>Playlist</span>
						<h1 className='text-3xl md:text-8xl font-extrabold font-secondary'>
							Liked Songs
						</h1>

						<div className='flex gap-1 md:gap-2 items-baseline flex-wrap'>
							<Link
								href='/profile'
								className='hover:underline md:w-[15ch] truncate text-white font-bold'>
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
			</div>
			<div ref={sentinelRef} className='h-px m-0' />
			<div className='flex gap-5 items-center px-4 md:px-8 sticky top-0 z-50 transition-colors duration-100'
				style={isSticky ? { backgroundColor: '#5930ca', paddingBlock: '10px' } : {}}
			>
				<SpotifyButton buttonType='play' onClick={() => setMusic(playlist)} />
				<SpotifyButton onClick={handleShuffle} className='hover:scale-105 transition-transform cursor-pointer' title='Shuffle Play'>
					<ShuffleIcon size={24} className='opacity-60 hover:opacity-100' />
				</SpotifyButton>
				<PlaylistNodeContextMenu item={playlist} dropdown>
					<EllipsisIcon size={24} className='cursor-pointer' />
				</PlaylistNodeContextMenu>
			</div>
			<div className='bg-linear-180 from-[#5930ca] to-transparent inset top-0 left-0 absolute w-full h-130'></div>
		</>
	)
}

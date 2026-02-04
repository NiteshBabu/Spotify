'use client'

import { ITrack } from '@/interfaces/track'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { PauseIcon, PlayIcon } from 'lucide-react'
import { useEffect, useState } from 'react'

interface TrackPlayButtonProps {
	track: ITrack
}

export function TrackPlayButton({ track }: TrackPlayButtonProps) {
	const { setMusic } = useMusicPlayer()
	const [isPlaying, setIsPlaying] = useState(false)

	useEffect(() => {
		if (!track) return
		let timeoutId: NodeJS.Timeout
		if (isPlaying) {
			setMusic(track)
			timeoutId = setTimeout(() => setIsPlaying(false), 3000)
		}
		return () => clearTimeout(timeoutId)
	}, [isPlaying, track, setMusic])

	return (
		<button
			className='bg-spotify hover:scale-105 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'
			onClick={() => setIsPlaying((old) => !old)}>
			{isPlaying ? (
				<PauseIcon fill='#000' stroke='none' />
			) : (
				<PlayIcon fill='#000' stroke='none' />
			)}
		</button>
	)
}

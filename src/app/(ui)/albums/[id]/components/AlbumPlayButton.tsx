'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { ITrack } from '@/interfaces/track'
import { useMusicPlayer } from '@/store/musicPlayer.store'

interface AlbumPlayButtonProps {
	tracks: ITrack[]
}

export function AlbumPlayButton({ tracks }: AlbumPlayButtonProps) {
	const { setMusic } = useMusicPlayer()

	return (
		<SpotifyButton
			buttonType='play'
			onClick={() => tracks?.[0] && setMusic(tracks[0] as any)}
		/>
	)
}

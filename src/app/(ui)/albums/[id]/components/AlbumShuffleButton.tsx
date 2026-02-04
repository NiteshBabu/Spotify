'use client'

import { ShuffleIcon } from '@/components/icons'
import { ITrack } from '@/interfaces/track'
import { useMusicPlayer } from '@/store/musicPlayer.store'

interface AlbumShuffleButtonProps {
  tracks: ITrack[]
}

export function AlbumShuffleButton({ tracks }: AlbumShuffleButtonProps) {
  const { setMusic } = useMusicPlayer()

  const handleShuffle = () => {
    if (tracks && tracks.length > 0) {
      const randomIndex = Math.floor(Math.random() * tracks.length)
      const randomTrack = tracks[randomIndex]
      setMusic(randomTrack as any)
    }
  }

  return (
    <button
      onClick={handleShuffle}
      className='hover:scale-105 transition-transform cursor-pointer'>
      <ShuffleIcon size={30} className='opacity-60 hover:opacity-100' />
    </button>
  )
}

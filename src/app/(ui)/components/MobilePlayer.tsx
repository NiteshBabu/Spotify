'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { Slider } from '@/components/ui/slider'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { SpotifyMarquee } from '@/components/ui/SpotifyMarquee'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import {
  ChevronDownIcon,
  EllipsisIcon,
  PauseIcon,
  PlayIcon,
  Repeat2Icon,
  Share2Icon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { toast } from 'sonner'
import TrackNodeContextMenu from './Library/components/NodeContextMenus/TrackNodeContextMenu'
import QueueButton from './QueueButton'

interface MobilePlayerProps {
  onClose: () => void
}

export default function MobilePlayer({ onClose }: MobilePlayerProps) {
  const {
    music,
    isPlaying,
    currentTime,
    duration,
    queue,
    currentIndex,
    isShuffled,
    repeatMode,
    playPause,
    seekTo,
    next,
    previous,
    toggleShuffle,
    toggleRepeat,
  } = useMusicPlayer()

  const { data: likedSongs } = useLikedSongs()
  const isLiked = likedSongs?.some((l) => l.trackId === music?.id)

  const [isDragging, setIsDragging] = useState(false)
  const [sliderValue, setSliderValue] = useState(currentTime)
  const [seekTarget, setSeekTarget] = useState<number | null>(null)

  useEffect(() => {
    if (!isDragging) {
      if (seekTarget !== null) {
        if (Math.abs(currentTime - seekTarget) < 1) {
          setSeekTarget(null)
          setSliderValue(currentTime)
        }
      } else {
        setSliderValue(currentTime)
      }
    }
  }, [currentTime, isDragging, seekTarget])

  const handleProgressChange = (value: number[]) => {
    setIsDragging(true)
    setSliderValue(value[0])
  }

  const handleProgressCommit = (value: number[]) => {
    const newTime = value[0]
    setSliderValue(newTime)
    setSeekTarget(newTime)
    setIsDragging(false)
    seekTo(newTime)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, '0')}`
  }

  if (!music) {
    return (
      <div className='h-full flex flex-col items-center justify-center p6 text-center gap-4'>
        <p className='text-white/60'>Nothing to show here, wanna search something?</p>
        <SpotifyButton
          buttonType='premium'
          className='w-fit'
          onClick={() => {
            onClose()
              ; (document.querySelector('#spotify-search') as HTMLElement)?.focus()
          }}>
          Search
        </SpotifyButton>
      </div>
    )
  }

  // Only YouTube tracks (11 chars) are supported for now
  const isYouTubeTrack = music.id.length === 11

  return (
    <div className='h-[90vh] flex flex-col bg-linear-to-b from-black/45 to-transparent p-6 backdrop-blur-3xl overflow-y-auto'>
      <div className='flex items-center justify-between mb-6'>
        <button
          onClick={onClose}
          className='text-white/60 hover:text-white transition-colors'>
          <ChevronDownIcon size={32} />
        </button>
        <TrackNodeContextMenu item={music as any} dropdown>
          <div className='text-white/60 hover:text-white transition-colors cursor-pointer'>
            <EllipsisIcon size={28} />
          </div>
        </TrackNodeContextMenu>
      </div>

      {music.image && (
        <div className='w-full aspect-square mb-8 rounded-lg overflow-hidden shadow-2xl'>
          <img
            src={music.image}
            alt={music.title}
            className='w-full h-full object-cover'
            referrerPolicy='no-referrer'
          />
        </div>
      )}

      <div className='flex justify-between items-start gap-4 mb-6'>
        <div className='flex-1 min-w-0'>
          <SpotifyMarquee>
            <Link
              href={music.href || '#'}
              className='text-white font-bold text-2xl hover:underline block mb-1'>
              {music.title}
            </Link>
          </SpotifyMarquee>
          <SpotifyMarquee>
            <div className='flex gap-1 flex-wrap'>
              {music.subtitles?.map((sub, i) => (
                <Link
                  key={i}
                  href={sub.href || '#'}
                  className='text-white/70 text-sm hover:underline hover:text-white'>
                  {sub.text}
                  {i < (music.subtitles?.length || 0) - 1 && ','}
                </Link>
              ))}
            </div>
          </SpotifyMarquee>
        </div>
      </div>

      {isYouTubeTrack ? (
        <>
          <div className='mb-2'>
            <Slider
              value={[sliderValue]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleProgressChange}
              onValueCommit={handleProgressCommit}
              formatValue={formatTime}
              className='cursor-pointer'
            />
          </div>

          <div className='flex justify-between items-center mb-8'>
            <span className='text-xs text-white/60'>
              {formatTime(isDragging ? sliderValue : currentTime)}
            </span>
            <span className='text-xs text-white/60'>{formatTime(duration)}</span>
          </div>

          <div className='flex items-center justify-between mb-8'>
            <button
              onClick={toggleShuffle}
              disabled={queue.length === 0}
              className={`transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer ${isShuffled ? 'text-spotify' : 'text-white/60'
                }`}
              title={isShuffled ? 'Shuffle on' : 'Shuffle off'}>
              <ShuffleIcon size={24} />
            </button>

            <div className='flex items-center gap-6'>
              <button
                onClick={previous}
                disabled={queue.length === 0}
                className='text-white/90 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                title='Previous'>
                <SkipBackIcon size={32} fill='white' />
              </button>

              <button
                onClick={playPause}
                className='bg-spotify text-black rounded-full p-4 hover:scale-105 transition-transform shadow-lg'
                title={isPlaying ? 'Pause' : 'Play'}>
                {isPlaying ? (
                  <PauseIcon size={32} fill='currentColor' />
                ) : (
                  <PlayIcon size={32} fill='currentColor' className='translate-x-0.5' />
                )}
              </button>

              <button
                onClick={next}
                disabled={
                  queue.length === 0 ||
                  (currentIndex >= queue.length - 1 && repeatMode !== 'all')
                }
                className='text-white/90 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors'
                title='Next'>
                <SkipForwardIcon size={32} fill='white' />
              </button>
            </div>

            <button
              onClick={toggleRepeat}
              className={`transition-colors cursor-pointer relative ${repeatMode !== 'off' ? 'text-spotify' : 'text-white/60'
                }`}
              title={`Repeat ${repeatMode}`}>
              <Repeat2Icon size={24} />
              {repeatMode === 'one' && (
                <span className='absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 text-[10px] font-bold'>
                  1
                </span>
              )}
            </button>
          </div>

          <div className='flex items-center justify-between'>
            <QueueButton />
            <div className='flex items-center gap-4'>
              <button
                title='Share'
                onClick={() => {
                  window.navigator.clipboard.writeText(
                    music?.href ?? window.location.toString()
                  )
                  toast('Link copied to clipboard')
                }}
                className='text-white/60 hover:text-white transition-colors'>
                <Share2Icon />
              </button>
              {isLiked !== undefined && (
                <LikeUnlikeButton track={music} isLiked={isLiked} />
              )}
            </div>
          </div>
        </>
      ) : (
        <div className='flex-1 flex items-center justify-center text-center px-4'>
          <div>
            <p className='text-white/70 mb-2'>Playback not available</p>
            <p className='text-xs text-white/50'>
              YouTube playback only (Spotify tracks not yet supported)
            </p>
          </div>
        </div>
      )}
    </div>
  )
}

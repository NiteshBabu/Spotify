'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { Slider } from '@/components/ui/slider'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import {
  ChevronUpIcon,
  PauseIcon,
  PlayIcon,
  Repeat2Icon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Volume1Icon,
  Volume2Icon,
  VolumeIcon,
  VolumeXIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import QueueButton from './QueueButton'

export default function PlayerControls({ onOpenMobilePlayer }: { onOpenMobilePlayer?: () => void }) {
  const {
    music,
    isPlaying,
    currentTime,
    duration,
    volume,
    isMuted,
    queue,
    currentIndex,
    isShuffled,
    repeatMode,
    playPause,
    seekTo,
    setVolume,
    setMuted,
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

  const handlePlayPause = () => {
    playPause()
  }

  const handleNext = () => {
    next()
  }

  const handlePrevious = () => {
    previous()
  }

  const handleShuffle = () => {
    toggleShuffle()
  }

  const handleRepeat = () => {
    toggleRepeat()
  }

  const handleVolumeChange = (value: number[]) => {
    const newVolume = value[0]
    if (newVolume === 0) {
      setMuted(true)
    } else {
      setMuted(false)
      setVolume(newVolume)
    }
  }

  const toggleMute = () => {
    setMuted(!isMuted)
  }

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
      <div className='fixed bottom-0 left-0 right-0 h-20 bg-black border-t border-white/10 flex items-center justify-center text-white/50'>
        <p>No track playing</p>
      </div>
    )
  }

  // Only YouTube tracks (11 chars) are supported for now
  const isYouTubeTrack = music.id.length === 11

  if (!isYouTubeTrack) {
    return (
      <div className='fixed bottom-0 left-0 right-0 h-20 bg-black border-t border-white/10 flex items-center justify-center text-white/50'>
        <div className='text-center'>
          <p className='font-medium text-white mb-1'>{music.title}</p>
          <p className='text-xs'>YouTube playback only (Spotify tracks not yet supported)</p>
        </div>
      </div>
    )
  }

  return (
    <div className='bg-linear-to-b from-black/95 to-black border-t border-white/10 backdrop-blur-lg z-50 mb-54 md:mb-0'>
      <div className='flex items-center justify-between gap-2 md:gap-4 px-2 md:px-4 py-1 md:py-0'>
        {/* Track info - left section */}
        <div className='flex items-center gap-2 md:gap-4 w-[25%] md:w-[30%] min-w-0'>
          {music.image && (
            <img
              src={music.image}
              alt={music.title}
              className='w-12 h-12 md:w-20 md:h-20 rounded-md object-cover shrink-0'
            />
          )}
          <div className='min-w-0 flex-1 flex gap-2 md:gap-5'>
            <div className='min-w-0 flex-1'>
              <Link
                href={music.href || '#'}
                className='text-white font-medium text-xs md:text-sm hover:underline truncate block'>
                {music.title}
              </Link>
              <div className='flex gap-1 flex-wrap'>
                {music.subtitles?.map((sub, i) => (
                  <Link
                    key={i}
                    href={sub.href || '#'}
                    className='text-white/60 text-[10px] md:text-xs hover:underline hover:text-white truncate'>
                    {sub.text}
                    {i < (music.subtitles?.length || 0) - 1 && ','}
                  </Link>
                ))}
              </div>
            </div>
            {/* Mobile expand button */}
            <button
              onClick={onOpenMobilePlayer}
              className='md:hidden text-white/60 hover:text-white transition-colors'
              title='Open player'>
              <ChevronUpIcon size={20} />
            </button>
            {isLiked !== undefined && (
              <div className='hidden md:block'>
                <LikeUnlikeButton track={music} isLiked={isLiked} />
              </div>
            )}
          </div>
        </div>

        {/* Playback controls - center section */}
        <div className='flex flex-col items-center w-[50%] md:w-[40%] max-w-3xl'>
          <div className='flex items-center gap-2 md:gap-5 mb-1 md:mb-2'>
            <button
              onClick={handleShuffle}
              disabled={queue.length === 0}
              className={`hidden md:block transition-colors disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer relative ${isShuffled ? 'text-green-500' : 'text-white/60 hover:text-white'
                }`}
              title={isShuffled ? 'Shuffle on' : 'Shuffle off'}>
              <ShuffleIcon size={18} />
              {isShuffled && (
                <span className='absolute -bottom-1 left-1/2 translate-y-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-spotify'></span>
              )}
            </button>

            <button
              onClick={handlePrevious}
              disabled={queue.length === 0}
              className='text-white/60 hover:text-white hover:scale-105 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed'
              title='Previous'>
              <SkipBackIcon size={16} className='md:w-4.5 md:h-4.5' />
            </button>

            <button
              onClick={handlePlayPause}
              className='bg-white text-black rounded-full p-1.5 md:p-2 hover:scale-105 transition-all shadow-lg cursor-pointer'
              title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? (
                <PauseIcon size={16} fill='currentColor' className='md:w-4.5 md:h-4.5' />
              ) : (
                <PlayIcon size={16} fill='currentColor' className='translate-x-px md:w-4.5 md:h-4.5' />
              )}
            </button>

            <button
              onClick={handleNext}
              disabled={queue.length === 0 || (currentIndex >= queue.length - 1 && repeatMode !== 'all')}
              className='text-white/60 hover:text-white hover:scale-105 transition-colors disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed'
              title='Next'>
              <SkipForwardIcon size={16} className='md:w-4.5 md:h-4.5' />
            </button>

            <button
              onClick={handleRepeat}
              className={`hidden md:block transition-colors cursor-pointer relative ${repeatMode !== 'off' ? 'text-green-500' : 'text-white/60 hover:text-white'
                }`}
              title={`Repeat ${repeatMode}`}>
              <Repeat2Icon size={18} />
              {repeatMode === 'one' && (
                <span className='absolute -mt-2 ml-2 text-[10px] font-bold'>1</span>
              )}
              {repeatMode !== 'off' && (
                <span className='absolute -bottom-1 left-1/2 translate-y-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-spotify'></span>
              )}
            </button>

          </div>

          <div className='hidden md:flex items-center gap-2 w-full'>
            <span className='text-xs text-white/60 w-10 text-right'>
              {formatTime(isDragging ? sliderValue : currentTime)}
            </span>
            <Slider
              value={[sliderValue]}
              max={duration || 100}
              step={0.1}
              onValueChange={handleProgressChange}
              onValueCommit={handleProgressCommit}
              formatValue={formatTime}
              className='flex-1 cursor-pointer'
            />
            <span className='text-xs text-white/60 w-10'>
              {formatTime(duration)}
            </span>
          </div>
        </div>

        {/* Queue and volume - right section */}
        <div className='hidden md:flex items-center gap-4 w-[30%] justify-end'>
          <QueueButton />

          <div className='flex gap-2 items-center'>
            <button
              onClick={toggleMute}
              className='text-white/60 hover:text-white transition-colors cursor-pointer'>
              {isMuted || volume === 0 ? (
                <VolumeXIcon size={18} />
              ) : volume < 33 ? (
                <VolumeIcon size={18} />
              ) : volume < 66 ? (
                <Volume1Icon size={18} />
              ) : (
                <Volume2Icon size={18} />
              )}
            </button>
            <Slider
              value={[isMuted ? 0 : volume]}
              max={100}
              step={1}
              onValueChange={handleVolumeChange}
              formatValue={(val) => `${Math.round(val)}%`}
              className='w-24 cursor-pointer'
            />
          </div>
        </div>

        {/* Mobile queue button */}
        <div className='md:hidden w-[25%] flex justify-end'>
          <QueueButton />
        </div>
      </div>

      {/* Mobile progress bar */}
      <div className='md:hidden flex items-center gap-2 px-2 pb-1'>
        <span className='text-[10px] text-white/60 w-8 text-right'>
          {formatTime(isDragging ? sliderValue : currentTime)}
        </span>
        <Slider
          value={[sliderValue]}
          max={duration || 100}
          step={0.1}
          onValueChange={handleProgressChange}
          onValueCommit={handleProgressCommit}
          formatValue={formatTime}
          className='flex-1 cursor-pointer'
        />
        <span className='text-[10px] text-white/60 w-8'>
          {formatTime(duration)}
        </span>
      </div>
    </div>
  )
}

'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { Slider } from '@/components/ui/slider'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import {
  PauseIcon,
  PlayIcon,
  Repeat2Icon,
  ShuffleIcon,
  SkipBackIcon,
  SkipForwardIcon,
  Volume2Icon,
  VolumeXIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'

export default function PlayerControls() {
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

  // Update slider value from currentTime when not dragging
  useEffect(() => {
    if (!isDragging) {
      // If we're seeking, wait for currentTime to get close to target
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

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newVolume = parseInt(e.target.value)
    setVolume(newVolume)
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
    <div className='bg-linear-to-b from-black/95 to-black border-t border-white/10 backdrop-blur-lg z-50'>
      <div className='flex items-center justify-between gap-4'>
        {/* Left: Track Info */}
        <div className='flex items-end gap-4 w-[30%] min-w-0'>
          {music.image && (
            <img
              src={music.image}
              alt={music.title}
              className='w-20 h-20 rounded-md object-cover shrink-0'
            />
          )}
          <div className='min-w-0 flex-1 flex gap-8'>
            <div className=''>
              <Link
                href={music.href || '#'}
                className='text-white font-medium text-sm hover:underline truncate block'>
                {music.title}
              </Link>
              <div className='flex gap-1 flex-wrap'>
                {music.subtitles?.map((sub, i) => (
                  <Link
                    key={i}
                    href={sub.href || '#'}
                    className='text-white/60 text-xs hover:underline hover:text-white'>
                    {sub.text}
                    {i < (music.subtitles?.length || 0) - 1 && ','}
                  </Link>
                ))}
              </div>
            </div>
            {isLiked !== undefined && (
              <LikeUnlikeButton track={music} isLiked={isLiked} />
            )}
          </div>
        </div>

        {/* Center: Playback Controls & Progress */}
        <div className='flex flex-col items-center w-[40%] max-w-3xl'>
          {/* Controls */}
          <div className='flex items-center gap-4 mb-2'>
            <button
              onClick={handleShuffle}
              disabled={queue.length === 0}
              className={`transition-colors disabled:opacity-30 disabled:cursor-not-allowed ${
                isShuffled ? 'text-green-500' : 'text-white/60 hover:text-white'
              }`}
              title={isShuffled ? 'Shuffle on' : 'Shuffle off'}>
              <ShuffleIcon size={16} />
            </button>

            <button
              onClick={handlePrevious}
              disabled={queue.length === 0}
              className='text-white/60 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed'
              title='Previous'>
              <SkipBackIcon size={20} />
            </button>

            <button
              onClick={handlePlayPause}
              className='bg-white text-black rounded-full p-2 hover:scale-105 transition-all shadow-lg'
              title={isPlaying ? 'Pause' : 'Play'}>
              {isPlaying ? (
                <PauseIcon size={20} fill='currentColor' />
              ) : (
                <PlayIcon size={20} fill='currentColor' className='translate-x-px' />
              )}
            </button>

            <button
              onClick={handleNext}
              disabled={queue.length === 0 || (currentIndex >= queue.length - 1 && repeatMode !== 'all')}
              className='text-white/60 hover:text-white transition-colors disabled:opacity-30 disabled:cursor-not-allowed'
              title='Next'>
              <SkipForwardIcon size={20} />
            </button>

            <button
              onClick={handleRepeat}
              className={`transition-colors ${
                repeatMode !== 'off' ? 'text-green-500' : 'text-white/60 hover:text-white'
              }`}
              title={`Repeat ${repeatMode}`}>
              <Repeat2Icon size={16} />
              {repeatMode === 'one' && (
                <span className='absolute -mt-2 ml-1 text-[10px] font-bold'>1</span>
              )}
            </button>
          </div>

          {/* Progress Bar & Time */}
          <div className='flex items-center gap-2 w-full'>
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

        {/* Right: Volume Controls */}
        <div className='flex items-center gap-3 w-[30%] justify-end'>
          <button
            onClick={toggleMute}
            className='text-white/60 hover:text-white transition-colors'>
            {isMuted || volume === 0 ? (
              <VolumeXIcon size={20} />
            ) : (
              <Volume2Icon size={20} />
            )}
          </button>
          <input
            type='range'
            min='0'
            max='100'
            step='1'
            value={isMuted ? 0 : volume}
            onChange={handleVolumeChange}
            className='w-24 h-1 bg-white/20 rounded-lg appearance-none cursor-pointer
							[&::-webkit-slider-thumb]:appearance-none
							[&::-webkit-slider-thumb]:w-3
							[&::-webkit-slider-thumb]:h-3
							[&::-webkit-slider-thumb]:rounded-full
							[&::-webkit-slider-thumb]:bg-white
							[&::-webkit-slider-thumb]:cursor-pointer
							hover:[&::-webkit-slider-thumb]:bg-green-500'
          />
        </div>
      </div>
    </div>
  )
}

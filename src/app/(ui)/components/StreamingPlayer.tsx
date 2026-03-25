'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

interface StreamingPlayerProps {
	videoId: string
}

export default function StreamingPlayer({ videoId }: StreamingPlayerProps) {
	const audioRef = useRef<HTMLAudioElement>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [audioUrl, setAudioUrl] = useState<string | null>(null)
	const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

	const {
		setIsPlaying,
		setCurrentTime,
		setDuration,
		onTrackEnd,
		volume,
		isMuted,
	} = useMusicPlayer()

	// Fetch streaming URL
	useEffect(() => {
		if (!videoId) return

		const fetchStreamingUrl = async () => {
			setLoading(true)
			setError(null)

			try {
				const response = await fetch(`/api/youtube/stream/${videoId}`)

				if (!response.ok) {
					throw new Error(`Failed to get stream URL: ${response.statusText}`)
				}

				const data = await response.json()

				if (!data.streamingUrl) {
					throw new Error('No stream URL returned')
				}

				setAudioUrl(data.streamingUrl)
			} catch (err) {
				console.error('Error fetching streaming URL:', err)
				const errorMessage = err instanceof Error ? err.message : 'Failed to load stream'
				setError(errorMessage)
				toast.error('Something went wrong. Try another song.', {
					description: errorMessage
				})
			} finally {
				setLoading(false)
			}
		}

		fetchStreamingUrl()
	}, [videoId])

	// Setup audio element event listeners
	useEffect(() => {
		const audio = audioRef.current
		if (!audio) return

		const handleLoadedMetadata = () => {
			setDuration(audio.duration)
		}

		const handlePlay = () => {
			setIsPlaying(true)
			startProgressTracking()
		}

		const handlePause = () => {
			setIsPlaying(false)
			stopProgressTracking()
		}

		const handleEnded = () => {
			setIsPlaying(false)
			setCurrentTime(0)
			stopProgressTracking()
			onTrackEnd()
		}

		const handleTimeUpdate = () => {
			setCurrentTime(audio.currentTime)
		}

		const handleError = (e: Event) => {
			toast.error('Something went wrong. Try another song.', {
				description: 'Audio playback failed'
			})
			console.error('Audio playback error:', e)
			setError('Failed to play audio')
			setIsPlaying(false)
			stopProgressTracking()
		}

		audio.addEventListener('loadedmetadata', handleLoadedMetadata)
		audio.addEventListener('play', handlePlay)
		audio.addEventListener('pause', handlePause)
		audio.addEventListener('ended', handleEnded)
		audio.addEventListener('timeupdate', handleTimeUpdate)
		audio.addEventListener('error', handleError)

		return () => {
			audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
			audio.removeEventListener('play', handlePlay)
			audio.removeEventListener('pause', handlePause)
			audio.removeEventListener('ended', handleEnded)
			audio.removeEventListener('timeupdate', handleTimeUpdate)
			audio.removeEventListener('error', handleError)
			stopProgressTracking()
		}
	}, [audioUrl])

	// Volume control
	useEffect(() => {
		if (!audioRef.current) return
		audioRef.current.volume = isMuted ? 0 : volume / 100
	}, [volume, isMuted])

	// Progress tracking
	const startProgressTracking = () => {
		if (progressIntervalRef.current) return

		progressIntervalRef.current = setInterval(() => {
			if (audioRef.current) {
				setCurrentTime(audioRef.current.currentTime)
			}
		}, 100)
	}

	const stopProgressTracking = () => {
		if (progressIntervalRef.current) {
			clearInterval(progressIntervalRef.current)
			progressIntervalRef.current = null
		}
	}

	// Expose audio controls to parent
	useEffect(() => {
		if (!audioRef.current) return

		// Store audio ref in a custom property that can be accessed by music player store
		const audio = audioRef.current
		;(window as any).__audioPlayer = {
			play: () => audio.play().catch(console.error),
			pause: () => audio.pause(),
			seekTo: (seconds: number) => {
				audio.currentTime = seconds
			},
			setVolume: (vol: number) => {
				audio.volume = vol / 100
			},
		}

		return () => {
			delete (window as any).__audioPlayer
		}
	}, [audioUrl])

	if (loading) {
		return (
			<div className='w-full h-full flex items-center justify-center bg-black/20 rounded'>
				<SpotifyLoader />
			</div>
		)
	}

	if (error || !audioUrl) {
		return (
			<div className='w-full h-full flex items-center justify-center bg-black/20 rounded p-4'>
				<p className='text-white/60 text-sm text-center'>
					{error || 'Failed to load audio stream'}
				</p>
			</div>
		)
	}

	return (
		<audio
			ref={audioRef}
			autoPlay
			preload='auto'
			src={audioUrl}
			className='hidden'
		/>
	)
}

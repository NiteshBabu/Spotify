'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useEffect, useRef, useState } from 'react'

interface YouTubeStreamingPlayerProps {
	videoId: string
}

/**
 * YouTube Streaming Player using youtubei.js
 * Provides HTML5 audio player with direct streaming URLs
 * Benefits:
 * - Audio-only streaming (smaller bandwidth)
 * - Full playback control
 * - Custom UI
 * - No YouTube branding
 */
export default function YouTubeStreamingPlayer({ videoId }: YouTubeStreamingPlayerProps) {
	const audioRef = useRef<HTMLAudioElement>(null)
	const [streamUrl, setStreamUrl] = useState<string | null>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (!videoId) return

		const fetchStreamUrl = async () => {
			setLoading(true)
			setError(null)

			try {
				const response = await fetch(`/api/youtube/stream/${videoId}`)
				
				if (!response.ok) {
					throw new Error(`Failed to get stream: ${response.statusText}`)
				}

				const data = await response.json()
				
				if (data.url) {
					setStreamUrl(data.url)
				} else {
					throw new Error('No stream URL returned')
				}
			} catch (err) {
				console.error('Error fetching YouTube stream:', err)
				setError(err instanceof Error ? err.message : 'Failed to load stream')
			} finally {
				setLoading(false)
			}
		}

		fetchStreamUrl()
	}, [videoId])

	useEffect(() => {
		if (streamUrl && audioRef.current) {
			// Auto-play when stream URL is ready
			audioRef.current.play().catch(err => {
				console.warn('Auto-play prevented:', err)
			})
		}
	}, [streamUrl])

	if (loading) {
		return (
			<div className='h-90 w-full flex items-center justify-center bg-black/20 rounded'>
				<SpotifyLoader />
			</div>
		)
	}

	if (error) {
		return (
			<div className='h-90 w-full flex items-center justify-center bg-red-900/20 rounded p-4'>
				<div className='text-center'>
					<p className='text-red-400 mb-2'>Failed to load audio stream</p>
					<p className='text-sm text-red-300/60'>{error}</p>
					<p className='text-xs text-gray-400 mt-2'>Falling back to YouTube embed...</p>
				</div>
			</div>
		)
	}

	return (
		<div className='h-90 w-full'>
			{streamUrl && (
				<audio
					ref={audioRef}
					src={streamUrl}
					controls
					autoPlay
					className='w-full h-full bg-black/40 rounded'
					controlsList='nodownload'
					onError={(e) => {
						console.error('Audio playback error:', e)
						setError('Playback failed')
					}}
				/>
			)}
		</div>
	)
}

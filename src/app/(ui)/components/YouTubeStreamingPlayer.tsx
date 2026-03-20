'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useEffect, useRef, useState } from 'react'

interface YouTubeStreamingPlayerProps {
	videoId: string
}

export default function YouTubeStreamingPlayer({ videoId }: YouTubeStreamingPlayerProps) {
	const audioRef = useRef<HTMLAudioElement>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)
	const [audioUrl, setAudioUrl] = useState<string | null>(null)

	useEffect(() => {
		if (!videoId) return

		const fetchAudioUrl = async () => {
			setLoading(true)
			setError(null)

			try {
				// Fetch audio streaming URL from API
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
				console.error('Error fetching audio URL:', err)
				setError(err instanceof Error ? err.message : 'Failed to load stream')
			} finally {
				setLoading(false)
			}
		}

		fetchAudioUrl()
	}, [videoId])

	if (loading) {
		return (
			<div className='h-90 w-full flex items-center justify-center bg-black/20 rounded'>
				<SpotifyLoader />
			</div>
		)
	}

	if (error) {
		// Fallback to YouTube iframe embed when streaming fails
		return (
			<iframe
				className='h-90 w-[99%] overflow-clip'
				data-testid='embed-iframe'
				src={`https://www.youtube.com/embed/${videoId}?autoplay=1&enablejsapi=1`}
				frameBorder='0'
				allowFullScreen={true}
				allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture'
				loading='lazy'
			/>
		)
	}

	return (
		<div className='h-90 w-full'>
			<audio
				ref={audioRef}
				controls
				autoPlay
				className='w-full h-full bg-black/40 rounded'
				controlsList='nodownload'
				src={audioUrl || undefined}
				onError={(e) => {
					console.error('Audio playback error:', e)
					setError('Failed to play audio')
				}}
			>
				Your browser does not support the audio element.
			</audio>
		</div>
	)
}

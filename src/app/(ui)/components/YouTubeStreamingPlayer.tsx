'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useEffect, useRef, useState } from 'react'

interface YouTubeStreamingPlayerProps {
	videoId: string
}

/**
 * YouTube Streaming Player using DASH.js and youtubei.js
 * Provides adaptive audio streaming with DASH manifest
 * Benefits:
 * - Adaptive bitrate streaming
 * - Better buffering and quality control
 * - Full playback control
 * - Custom UI
 * - No YouTube branding
 */
export default function YouTubeStreamingPlayer({ videoId }: YouTubeStreamingPlayerProps) {
	const videoRef = useRef<HTMLVideoElement>(null)
	const playerRef = useRef<any>(null)
	const [loading, setLoading] = useState(true)
	const [error, setError] = useState<string | null>(null)

	useEffect(() => {
		if (!videoId) return

		const initializeDashPlayer = async () => {
			setLoading(true)
			setError(null)

			try {
				// Fetch DASH manifest from API
				const response = await fetch(`/api/youtube/stream/${videoId}`)
				
				if (!response.ok) {
					throw new Error(`Failed to get manifest: ${response.statusText}`)
				}

				const data = await response.json()
				
				if (!data.manifest) {
					throw new Error('No manifest returned')
				}

				// Import dashjs dynamically
				const dashjs = await import('dashjs')

				// Convert manifest to data URI
				const uri = "data:application/dash+xml;charset=utf-8;base64," + btoa(data.manifest)

				if (videoRef.current) {
					// Create and initialize DASH player
					const player = dashjs.MediaPlayer().create()
					player.initialize(videoRef.current, uri, true)
					playerRef.current = player

					// Set up player settings
					player.updateSettings({
						streaming: {
							abr: {
								autoSwitchBitrate: {
									audio: true
								}
							}
						}
					})
				}
			} catch (err) {
				console.error('Error initializing DASH player:', err)
				setError(err instanceof Error ? err.message : 'Failed to load stream')
			} finally {
				setLoading(false)
			}
		}

		initializeDashPlayer()

		// Cleanup
		return () => {
			if (playerRef.current) {
				playerRef.current.destroy()
				playerRef.current = null
			}
		}
	}, [videoId])

	if (loading) {
		return (
			<div className='h-90 w-full flex items-center justify-center bg-black/20 rounded'>
				<SpotifyLoader />
			</div>
		)
	}

	if (error) {
		// Fallback to YouTube iframe embed when DASH streaming fails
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
			<video
				ref={videoRef}
				controls
				autoPlay
				className='w-full h-full bg-black/40 rounded'
				controlsList='nodownload'
				onError={(e) => {
					console.error('Video playback error:', e)
					setError('Playback failed')
				}}
			/>
		</div>
	)
}

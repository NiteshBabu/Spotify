'use client'

import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import {
    Sheet,
    SheetContent,
    SheetOverlay,
    SheetPortal,
} from '@/components/ui/sheet'
import { SpotifyMarquee } from '@/components/ui/SpotifyMarquee'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { ChevronDownIcon, EllipsisIcon, ShareIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useRef } from 'react'
import { toast } from 'sonner'
import TrackNodeContextMenu from './Library/components/NodeContextMenus/TrackNodeContextMenu'

// Declare YouTube IFrame API types
declare global {
	interface Window {
		YT: any
		onYouTubeIframeAPIReady: () => void
	}
}

interface MobilePlayerSheetProps {
	open: boolean
	onOpenChange: (open: boolean) => void
}

export default function MobilePlayerSheet({
	open,
	onOpenChange,
}: MobilePlayerSheetProps) {
	const { music } = useMusicPlayer()

	if (!music) return null

	return (
		<Sheet open={open} onOpenChange={onOpenChange}>
			<SheetPortal>
				<SheetOverlay />
				<SheetContent
					side='bottom'
					className='h-[90vh] overflow-y-auto border-white/10'>
					<div className='flex flex-col h-full pb-24'>
						{/* Header */}
						<div className='flex items-center justify-between mb-6'>
							<button
								onClick={() => onOpenChange(false)}
								className='text-white/60 hover:text-white'>
								<ChevronDownIcon size={28} />
							</button>
							{music && (
								<TrackNodeContextMenu item={music} dropdown>
									<EllipsisIcon
										size={24}
										className='text-white/60 hover:text-white cursor-pointer'
									/>
								</TrackNodeContextMenu>
							)}
						</div>

						{/* Album Art */}
						{music.image && (
							<div className='w-full aspect-square mb-6 rounded-lg overflow-hidden shadow-2xl'>
								<img
									src={music.image}
									alt={music.title}
									className='w-full h-full object-cover'
								/>
							</div>
						)}

						{/* Track Info */}
						<div className='flex justify-between items-start mb-6'>
							<div className='flex-1 min-w-0 pr-4'>
								<SpotifyMarquee>
									<Link
										href={music.href || '#'}
										className='text-white font-bold text-2xl hover:underline block'>
										{music.title}
									</Link>
								</SpotifyMarquee>
								<SpotifyMarquee>
									<div className='flex gap-1 flex-wrap mt-1'>
										{music.subtitles?.map((sub, i) => (
											<Link
												key={i}
												href={sub.href || '#'}
												className='text-white/60 text-base hover:underline hover:text-white'>
												{sub.text}
												{i < (music.subtitles?.length || 0) - 1 && ','}
											</Link>
										))}
									</div>
								</SpotifyMarquee>
							</div>
							<div className='flex gap-3 items-center'>
								<button
									title='Copy link to Song'
									onClick={() => {
										window.navigator.clipboard.writeText(
											music?.href ?? window.location.toString()
										)
										toast('Link copied to clipboard')
									}}
									className='text-white/60 hover:text-white'>
									<ShareIcon size={24} />
								</button>
								<MobileLikeButton trackId={music.id} />
							</div>
						</div>

						{/* Embedded Player */}
						{music.id.length === 11 && (
							<div className='w-full aspect-video rounded-lg overflow-hidden'>
								<YouTubePlayer id={music.id} />
							</div>
						)}
					</div>
				</SheetContent>
			</SheetPortal>
		</Sheet>
	)
}

const MobileLikeButton = ({ trackId }: { trackId: string }) => {
	const { data: likedSongs } = useLikedSongs()
	const isLiked = likedSongs?.some((l) => l.trackId === trackId)

	const track = { id: trackId, type: 'track' as const }

	return <LikeUnlikeButton track={track} isLiked={isLiked ?? false} />
}

const YouTubePlayer = ({ id }: { id: string }) => {
	const playerRef = useRef<any>(null)
	const containerRef = useRef<HTMLDivElement>(null)
	const {
		setYoutubePlayer,
		setIsPlaying,
		setCurrentTime,
		setDuration,
		onTrackEnd,
	} = useMusicPlayer()
	const progressIntervalRef = useRef<NodeJS.Timeout | null>(null)

	// Progress tracking
	const startProgressTracking = () => {
		if (progressIntervalRef.current) return

		progressIntervalRef.current = setInterval(() => {
			if (playerRef.current?.getCurrentTime) {
				const time = playerRef.current.getCurrentTime()
				setCurrentTime(time)
			}
		}, 100)
	}

	const stopProgressTracking = () => {
		if (progressIntervalRef.current) {
			clearInterval(progressIntervalRef.current)
			progressIntervalRef.current = null
		}
	}

	useEffect(() => {
		if (!window.YT) {
			const tag = document.createElement('script')
			tag.src = 'https://www.youtube.com/iframe_api'
			const firstScriptTag = document.getElementsByTagName('script')[0]
			firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)

			window.onYouTubeIframeAPIReady = () => {
				initPlayer()
			}
		} else {
			initPlayer()
		}

		function initPlayer() {
			if (!containerRef.current) return

			playerRef.current = new window.YT.Player(containerRef.current, {
				videoId: id,
				playerVars: {
					autoplay: 0,
					controls: 1,
					modestbranding: 1,
					rel: 0,
				},
				events: {
					onReady: (event: any) => {
						setYoutubePlayer(event.target)
						setDuration(event.target.getDuration())
						startProgressTracking()
					},
					onStateChange: (event: any) => {
						const playing = event.data === 1
						setIsPlaying(playing)

						if (playing) {
							startProgressTracking()
						} else {
							stopProgressTracking()
						}

						if (event.data === 0) {
							setCurrentTime(0)
							onTrackEnd()
						}
					},
				},
			})
		}

		return () => {
			stopProgressTracking()
			if (playerRef.current?.destroy) {
				playerRef.current.destroy()
			}
		}
	}, [id])

	return <div ref={containerRef} className='w-full h-full' />
}

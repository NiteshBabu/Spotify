import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { SpotifyMarquee } from '@/components/ui/SpotifyMarquee'
import { useLikedSongs } from '@/hooks/queries/tracks'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { useLayoutStore } from '@/store/layout.store'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useUser } from '@clerk/nextjs'
import {
	ChevronLeftIcon,
	EllipsisIcon,
	PanelRightCloseIcon,
	ShareIcon
} from 'lucide-react'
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

export default function Player() {
	const { isPlayerCollapsed, collapsePlayer, expandPlayer } = useLayoutStore()
	const { music, init } = useMusicPlayer()
	const { isSignedIn, isLoaded } = useUser()

	useEffect(() => {
		isLoaded && isSignedIn && init()
	}, [init])

	return (
		<div className='relative h-full'>
			<button
				title='Expand Player'
				className={`${isPlayerCollapsed ? '' : 'hidden'
					} my-auto cursor-pointer opacity-60 hover:opacity-80 hover:scale-110 duration-300 absolute inset-0 z-10`}
				onClick={() => expandPlayer()}>
				<ChevronLeftIcon size={30} />
			</button>
			<div
				className={`h-full flex flex-col min-h-full justify-between duration-300 bg-cover bg-center bg-no-repeat relative isolate  ${isPlayerCollapsed ? 'opacity-0 group-hover:opacity-60' : 'opacity-100'
					}`}>
				{
					music?.image &&
					<img
						src={music.image}
						alt=''
						className='absolute -z-10 w-full h-full duration-300 object-cover'
						referrerPolicy='no-referrer'
					/>
				}
				<div className='absolute inset-0 bg-linear-to-b from-black/60 to-transparent transition-opacity duration-300 group-hover:opacity-60 z-0' />

				<div className='flex items-center px-3 py-4 -translate-x-5 group-hover:translate-x-0 duration-300 group-hover:gap-2 z-10 relative'>
					
						<button
							title='Minimise Player'
							className={`opacity-0 group-hover:opacity-60 hover:opacity-100 cursor-pointer ${isPlayerCollapsed && 'opacity-0!'
								}`}
							onClick={() => collapsePlayer()}>
							<PanelRightCloseIcon />
						</button>
					
					<SpotifyMarquee>
						<Link
							title={music?.title}
							href={`/tracks/${music?.id}`}
							className='font-secondary text-lg text-white hover:underline'>
							{music?.title}
						</Link>
					</SpotifyMarquee>
					{music && (
						<TrackNodeContextMenu item={music} dropdown>
							<EllipsisIcon
								className={`opacity-0 group-hover:opacity-60 hover:opacity-100 cursor-pointer ${isPlayerCollapsed && 'opacity-0!'
									}`}
							/>
						</TrackNodeContextMenu>
					)}
				</div>
				{music ? (
					<NowPlaying music={music} />
				) : (
					<div
						className={`my-auto p-2 text-center grid gap-4 w-full  ${isPlayerCollapsed ? 'opacity-0' : 'opacity-100 duration-500'
							}`}>
						<p>Nothing to show here, wanna search something?</p>

						<SpotifyButton
							buttonType='premium'
							className='w-fit mx-auto'
							onClick={() => {
								; (
									document.querySelector('#spotify-search') as HTMLElement
								)?.focus()
							}}>
							Search
						</SpotifyButton>
					</div>
				)}
			</div>
		</div>
	)
}

const NowPlaying = ({
	music,
}: {
	music: LibraryItemBase & { type: 'track' }
}) => {
	const { data: likedSongs } = useLikedSongs()
	const isLiked = likedSongs?.some((l) => l.trackId === music?.id)

	return (
		<div className='relative z-10 min-w-87.5'>
			<div className='px-3 flex justify-between items-center mb-4 leading-tight'>
				<div className='grid'>
					<SpotifyMarquee>
						<Link
							title={music.title}
							href={`/tracks/${music?.id}`}
							className='font-secondary text-2xl text-white hover:underline'>
							{music.title}
						</Link>
					</SpotifyMarquee>
					<SpotifyMarquee>
						{music.subtitles?.map((item, index: number) =>
							item.href ? (
								<Link
									key={index}
									href={item.href}
									className='text-white/60 hover:underline hover:text-white comma'>
									{item.text}
								</Link>
							) : (
								<span className='text-white/60 comma'>{item.text}</span>
							)
						)}
					</SpotifyMarquee>
				</div>
				<div className='flex gap-4 items-center min-h-full'>
					<button
						title='Copy link to Song'
						onClick={() => {
							window.navigator.clipboard.writeText(
								music?.href ?? window.location.toString()
							)
							toast('Link copied to clipboard')
						}}
						className='opacity-0 max-w-0 group-hover:opacity-80 hover:opacity-100 group-hover:max-w-32 duration-300 ease-out transition-all overflow-hidden translate-x-4 group-hover:translate-x-0 cursor-pointer'>
						<ShareIcon />
					</button>
					<LikeUnlikeButton track={music} isLiked={isLiked ?? false} />
				</div>
			</div>
			{music.id.length === 11 ? (
				<YouTubePlayer id={music.id} />
			) : (
				<SpotifyPlayer id={music.id} />
			)}
		</div>
	)
}

const YouTubePlayer = ({ id }: { id: string }) => {
	const playerRef = useRef<any>(null)
	const containerRef = useRef<HTMLDivElement>(null)
	const { setYoutubePlayer, setIsPlaying, setCurrentTime, setDuration, onTrackEnd } = useMusicPlayer()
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
					autoplay: 1,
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

	return (
		<>
			{/* <YouTubeStreamingPlayer videoId={id} /> */}
			<div
				ref={containerRef}
				className='h-90 w-[99%] overflow-clip'
				data-testid='youtube-embed'
			/>
		</>
	)
}

const SpotifyPlayer = ({ id }: { id: string }) => {
	return (
		<iframe
			className='h-90 w-[99%] overflow-clip'
			data-testid='embed-iframe'
			src={`https://open.spotify.com/embed/track/${id}`}
			frameBorder='0'
			allowFullScreen={true}
			allow='autoplay;clipboard-write; encrypted-media; fullscreen; picture-in-picture'
			loading='lazy'></iframe>
	)
}

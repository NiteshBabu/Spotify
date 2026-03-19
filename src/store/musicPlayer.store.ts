import { getRecentlyPlayed, logRecentlyPlayed } from '@/lib/dal/track.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { queryClient } from '@/lib/queryClient'
import { getFirstTrack } from '@/lib/utils'
import { create } from 'zustand'

// Helper function to shuffle array
const shuffleArray = <T,>(array: T[]): T[] => {
	const shuffled = [...array]
	for (let i = shuffled.length - 1; i > 0; i--) {
		const j = Math.floor(Math.random() * (i + 1));
		[shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]]
	}
	return shuffled
}

type RepeatMode = 'off' | 'all' | 'one'

interface MusicPlayerState {
	music: (LibraryItemBase & { type: 'track' }) | null
	queue: (LibraryItemBase & { type: 'track' })[]
	originalQueue: (LibraryItemBase & { type: 'track' })[]
	currentIndex: number
	initialized: boolean
	youtubePlayer: any | null
	isPlaying: boolean
	currentTime: number
	duration: number
	volume: number
	isMuted: boolean
	isShuffled: boolean
	repeatMode: RepeatMode
	setMusic: (node: LibraryItemBase, queue?: LibraryItemBase[], index?: number) => Promise<void>
	setQueue: (queue: (LibraryItemBase & { type: 'track' })[], index?: number) => void
	next: () => void
	previous: () => void
	toggleShuffle: () => void
	toggleRepeat: () => void
	onTrackEnd: () => void
	init: () => void
	setYoutubePlayer: (player: any) => void
	setIsPlaying: (playing: boolean) => void
	setCurrentTime: (time: number) => void
	setDuration: (duration: number) => void
	setVolume: (volume: number) => void
	setMuted: (muted: boolean) => void
	play: () => void
	pause: () => void
	playPause: () => void
	seekTo: (seconds: number) => void
}

export const useMusicPlayer = create<MusicPlayerState>((set, get) => {
	let requestId = 0

	return {
		music: null,
		queue: [],
		originalQueue: [],
		currentIndex: -1,
		initialized: false,
		youtubePlayer: null,
		isPlaying: false,
		currentTime: 0,
		duration: 0,
		volume: 70,
		isMuted: false,
		isShuffled: false,
		repeatMode: 'off',

		setMusic: async (node, queue?, index?) => {
			const currentRequest = ++requestId
			const track = await getFirstTrack(node)

			if (currentRequest !== requestId || !track) return

			const updates: any = { music: track, isPlaying: false, currentTime: 0, duration: 0 }
			
			if (queue) {
				const queueTracks = queue as (LibraryItemBase & { type: 'track' })[]
				updates.originalQueue = queueTracks
				const newQueue = get().isShuffled ? shuffleArray(queueTracks) : queueTracks
				updates.queue = newQueue
				
				// Find the correct index in the queue (shuffled or not)
				const trackIndex = newQueue.findIndex(t => t.id === track.id)
				updates.currentIndex = trackIndex >= 0 ? trackIndex : (index ?? 0)
			}
			
			set(updates)
			await logRecentlyPlayed(track)
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'recently-played'],
			})
		},
		
		setQueue: (queue, index = 0) => {
			set({ queue, currentIndex: index })
		},
		
		next: async () => {
			const { queue, currentIndex, repeatMode } = get()
			if (queue.length === 0) return
			
			const nextIndex = currentIndex + 1
			if (nextIndex >= queue.length) {
				// If repeat all, go to first track
				if (repeatMode === 'all') {
					await get().setMusic(queue[0], queue, 0)
				}
				return
			}
			
			await get().setMusic(queue[nextIndex], queue, nextIndex)
		},
		
		toggleShuffle: () => {
			const { isShuffled, originalQueue, queue, music } = get()
			
			if (isShuffled) {
				// Turn off shuffle - restore original order

				const currentTrackIndex = originalQueue.findIndex(t => t.id === music?.id)
				set({ 
					isShuffled: false, 
					queue: originalQueue,
					currentIndex: currentTrackIndex >= 0 ? currentTrackIndex : 0
				})
			} else {
				// Turn on shuffle

				const shuffled = shuffleArray(originalQueue)
				const currentTrackIndex = shuffled.findIndex(t => t.id === music?.id)
				set({ 
					isShuffled: true, 
					queue: shuffled,
					currentIndex: currentTrackIndex >= 0 ? currentTrackIndex : 0
				})
			}
		},
		
		toggleRepeat: () => {
			const { repeatMode } = get()
			const modes: RepeatMode[] = ['off', 'all', 'one']
			const currentIndex = modes.indexOf(repeatMode)
			const nextMode = modes[(currentIndex + 1) % modes.length]

			set({ repeatMode: nextMode })
		},
		
		onTrackEnd: async () => {
			const { repeatMode } = get()
			
			// If repeat one, restart current track
			if (repeatMode === 'one') {

				get().seekTo(0)
				get().play()
				return
			}
			
			// Otherwise play next track
			await get().next()
		},
		
		previous: async () => {
			const { queue, currentIndex, currentTime } = get()
			
			// If more than 3 seconds into the song, restart current song
			if (currentTime > 3) {
				get().seekTo(0)
				return
			}
			
			if (queue.length === 0) return
			
			const prevIndex = currentIndex - 1
			if (prevIndex < 0) {
				get().seekTo(0)
				return
			}
			
			await get().setMusic(queue[prevIndex], queue, prevIndex)
		},
		
		init: async () => {
			if (get().initialized) return

			const recentTracks = await getRecentlyPlayed()
			if (!recentTracks || recentTracks.length <= 0) {
				set({ initialized: true })
				return
			}

			set({
				music: recentTracks[0].trackSnapshot as LibraryItemBase & {
					type: 'track'
				},
				initialized: true,
			})
		},

		setYoutubePlayer: (player) => set({ youtubePlayer: player }),
		setIsPlaying: (playing) => set({ isPlaying: playing }),
		setCurrentTime: (time) => set({ currentTime: time }),
	setDuration: (duration) => set({ duration }),
	
	setVolume: (volume) => {
		set({ volume, isMuted: volume === 0 })
		const { youtubePlayer } = get()
		if (youtubePlayer?.setVolume) {
			youtubePlayer.setVolume(volume)
		}
	},
	
	setMuted: (muted) => {
		set({ isMuted: muted })
		const { youtubePlayer, volume } = get()
		if (youtubePlayer?.setVolume) {
			youtubePlayer.setVolume(muted ? 0 : volume)
		}
	},
	
	play: () => {
		const { youtubePlayer } = get()
		if (youtubePlayer?.playVideo) {
			youtubePlayer.playVideo()
		}
	},

	pause: () => {
		const { youtubePlayer } = get()
		if (youtubePlayer?.pauseVideo) {
			youtubePlayer.pauseVideo()
		}
	},

	playPause: () => {
		const { isPlaying, youtubePlayer } = get()
		if (isPlaying) {
			get().pause()
		} else {
			get().play()
		}
	},

	seekTo: (seconds) => {
		const { youtubePlayer } = get()
		if (youtubePlayer?.seekTo) {
			youtubePlayer.seekTo(seconds, true)
		}
	},
	}
})

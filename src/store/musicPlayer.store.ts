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
	reorderQueue: (fromIndex: number, toIndex: number) => void
	addToQueue: (track: LibraryItemBase & { type: 'track' }) => void
	removeFromQueue: (index: number) => void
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
		
		reorderQueue: (fromIndex, toIndex) => {
			const { queue, currentIndex, music } = get()
			const newQueue = [...queue]
			const [movedItem] = newQueue.splice(fromIndex, 1)
			newQueue.splice(toIndex, 0, movedItem)
			
			// Update currentIndex to track the currently playing song
			let newCurrentIndex = currentIndex
			if (music) {
				newCurrentIndex = newQueue.findIndex(t => t.id === music.id)
			}
			
			set({ queue: newQueue, currentIndex: newCurrentIndex })
		},
		
		addToQueue: (track) => {
			const { queue, originalQueue, currentIndex, music } = get()
			
			// Check if track already exists in queue
			const existingIndex = queue.findIndex(t => t.id === track.id)
			
			if (existingIndex !== -1) {
				// Track exists, move it to the end
				const newQueue = [...queue]
				const [movedTrack] = newQueue.splice(existingIndex, 1)
				newQueue.push(movedTrack)
				
				// Also update original queue
				const existingOriginalIndex = originalQueue.findIndex(t => t.id === track.id)
				const newOriginalQueue = [...originalQueue]
				if (existingOriginalIndex !== -1) {
					const [movedOriginalTrack] = newOriginalQueue.splice(existingOriginalIndex, 1)
					newOriginalQueue.push(movedOriginalTrack)
				}
				
				// Update currentIndex if needed
				let newCurrentIndex = currentIndex
				if (music && existingIndex < currentIndex) {
					newCurrentIndex = currentIndex - 1
				} else if (music) {
					newCurrentIndex = newQueue.findIndex(t => t.id === music.id)
				}
				
				set({ queue: newQueue, originalQueue: newOriginalQueue, currentIndex: newCurrentIndex })
			} else {
				// Track doesn't exist, add to end
				const newQueue = [...queue, track]
				const newOriginalQueue = [...originalQueue, track]
				set({ queue: newQueue, originalQueue: newOriginalQueue })
			}
		},
		
		removeFromQueue: (index) => {
			const { queue, originalQueue, currentIndex, music } = get()
			const newQueue = [...queue]
			const removedTrack = newQueue[index]
			newQueue.splice(index, 1)
			
			// Remove from original queue as well
			const newOriginalQueue = originalQueue.filter(t => t.id !== removedTrack.id)
			
			// Update currentIndex if needed
			let newCurrentIndex = currentIndex
			if (music) {
				newCurrentIndex = newQueue.findIndex(t => t.id === music.id)
			} else if (currentIndex >= index) {
				newCurrentIndex = Math.max(0, currentIndex - 1)
			}
			
			set({ queue: newQueue, originalQueue: newOriginalQueue, currentIndex: newCurrentIndex })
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
		
		// Support both YouTube iframe player and streaming audio player
		if (youtubePlayer?.setVolume) {
			youtubePlayer.setVolume(volume)
		} else if ((window as any).__audioPlayer?.setVolume) {
			;(window as any).__audioPlayer.setVolume(volume)
		}
	},
	
	setMuted: (muted) => {
		set({ isMuted: muted })
		const { youtubePlayer, volume } = get()
		
		// Support both YouTube iframe player and streaming audio player
		if (youtubePlayer?.setVolume) {
			youtubePlayer.setVolume(muted ? 0 : volume)
		} else if ((window as any).__audioPlayer?.setVolume) {
			;(window as any).__audioPlayer.setVolume(muted ? 0 : volume)
		}
	},
	
	play: () => {
		const { youtubePlayer } = get()
		
		// Support both YouTube iframe player and streaming audio player
		if (youtubePlayer?.playVideo) {
			youtubePlayer.playVideo()
		} else if ((window as any).__audioPlayer?.play) {
			;(window as any).__audioPlayer.play()
		}
	},

	pause: () => {
		const { youtubePlayer } = get()
		
		// Support both YouTube iframe player and streaming audio player
		if (youtubePlayer?.pauseVideo) {
			youtubePlayer.pauseVideo()
		} else if ((window as any).__audioPlayer?.pause) {
			;(window as any).__audioPlayer.pause()
		}
	},

	playPause: () => {
		const { isPlaying } = get()
		if (isPlaying) {
			get().pause()
		} else {
			get().play()
		}
	},

	seekTo: (seconds) => {
		const { youtubePlayer } = get()
		
		// Support both YouTube iframe player and streaming audio player
		if (youtubePlayer?.seekTo) {
			youtubePlayer.seekTo(seconds, true)
		} else if ((window as any).__audioPlayer?.seekTo) {
			;(window as any).__audioPlayer.seekTo(seconds)
		}
	},
	}
})

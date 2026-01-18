import { getRecentlyPlayed, logRecentlyPlayed } from '@/lib/dal/track.action'
import { LibraryItemBase } from '@/lib/parseSpotifyItems'
import { queryClient } from '@/lib/queryClient'
import { getFirstTrack } from '@/lib/utils'
import { create } from 'zustand'

interface MusicPlayerState {
	music: (LibraryItemBase & { type: 'track' }) | null
	initialized: boolean
	setMusic: (node: LibraryItemBase) => Promise<void>
	init: () => void
}

export const useMusicPlayer = create<MusicPlayerState>((set, get) => {
	let requestId = 0

	return {
		music: null,
		initialized: false,

		setMusic: async (node) => {
			const currentRequest = ++requestId
			const track = await getFirstTrack(node)

			if (currentRequest !== requestId || !track) return

			set({ music: track })
			await logRecentlyPlayed(track)
			queryClient.invalidateQueries({
				queryKey: ['spotify', 'recently-played'],
			})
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
	}
})

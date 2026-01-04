import { ITrack } from '@/interfaces/track'
import { LibraryTrackItem } from '@/lib/parseSpotifyItems'
import { create } from 'zustand'

interface MusicPlayerState {
	music: (ITrack & LibraryTrackItem) | null
	setMusic: (track: ITrack & LibraryTrackItem) => void
}

export const useMusicPlayer = create<MusicPlayerState>((set, get) => ({
	music: null,
	setMusic: (track: ITrack & LibraryTrackItem) => {
		set({
			music: track,
		})
	},
}))

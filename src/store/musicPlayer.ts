import { create } from 'zustand'

interface MusicPlayerState {
	musicId: string | null
	setMusicId: (id: string) => void
}

export const useMusicPlayer = create<MusicPlayerState>((set, get) => ({
	musicId: null,
	setMusicId: (id: string) => {
		set({ musicId: id })
	},
}))

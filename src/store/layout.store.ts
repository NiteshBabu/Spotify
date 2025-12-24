import { create } from 'zustand'

type LibraryMode = 'normal' | 'expanded'

interface LayoutState {
	libraryMode: LibraryMode
	isPlayerCollapsed: boolean

	expandLibrary: () => void
	collapseLibrary: () => void
	toggleLibrary: () => void

	collapsePlayer: () => void
	expandPlayer: () => void
}

export const useLayoutStore = create<LayoutState>((set, get) => ({
	libraryMode: 'normal',
	isPlayerCollapsed: true,

	expandLibrary: () => set({ libraryMode: 'expanded' }),
	collapseLibrary: () => set({ libraryMode: 'normal' }),
	toggleLibrary: () =>
		set({
			libraryMode: get().libraryMode === 'normal' ? 'expanded' : 'normal',
		}),

	collapsePlayer: () => set({ isPlayerCollapsed: true }),
	expandPlayer: () => set({ isPlayerCollapsed: false }),
}))

import { IEntityType } from '@/interfaces/spotify'
import { create } from 'zustand'

export type LibraryMode = 'compact' | 'list' | 'grid' | 'grid-compact'
export type LibraryOrderBy = 'name' | 'createdAt'
export type LibraryFilter = IEntityType | null

interface LibraryState {
	mode: LibraryMode
	search: string
	orderBy: LibraryOrderBy
	filter: LibraryFilter
	pane: {
		parentId: string | null
	}

	openFolder: (id: string) => void
	goBack: () => void
	setMode: (mode: LibraryMode) => void
	setFilter: (filter: LibraryFilter) => void
	setSearch: (search: string) => void
	setOrderBy: (orderBy: LibraryOrderBy) => void
}

export const useLibraryStore = create<LibraryState>((set) => ({
	mode: 'list',
	search: '',
	filter: null,
	orderBy: 'createdAt',
	pane: { parentId: null },

	openFolder: (id: string) => set({ pane: { parentId: id } }),

	goBack: () => set({ pane: { parentId: null } }),

	setFilter: (filter) =>
		set({
			filter,
		}),

	setSearch: (search) => set({ search }),

	setMode: (mode) =>
		set({
			mode,
		}),

	setOrderBy: (orderBy) => set({ orderBy }),
}))

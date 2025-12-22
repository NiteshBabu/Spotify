import { IEntityType } from '@/interfaces/spotify'
import { create } from 'zustand'

export type LibraryMode = 'compact' | 'list' | 'grid' | 'grid-compact'
export type LibraryOrderBy = 'name' | 'created_at'
export type LibraryFilter = IEntityType | null

interface LibraryState {
	mode: LibraryMode
	search: string
	orderBy: LibraryOrderBy
	filter: LibraryFilter

	setMode: (mode: LibraryMode) => void
	setFilter: (filter: LibraryFilter) => void
	setSearch: (search: string) => void
	setOrderBy: (orderBy: LibraryOrderBy) => void
}

export const useLibraryStore = create<LibraryState>((set) => ({
	mode: 'list',
	search: '',
	filter: null,
	orderBy: 'created_at',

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

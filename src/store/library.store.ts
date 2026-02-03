import { IEntityType } from '@/interfaces/spotify'
import { create } from 'zustand'

export type LibraryMode = 'compact' | 'list' | 'grid' | 'grid-compact'
export type LibraryOrderBy = 'name' | 'timestamp'
export type LibraryFilter = IEntityType | null

interface LibraryState {
	mode: LibraryMode
	search: string
	orderBy: LibraryOrderBy
	filter: LibraryFilter
	currentFolderId: string | null
	currentFolderName: string
	navigationStack: { id: string | null, name: string }[]
	isDragNavigating: boolean

	openFolder: (id: string, name: string) => void
	goBack: () => void
	canGoBack: () => boolean
	setMode: (mode: LibraryMode) => void
	setFilter: (filter: LibraryFilter) => void
	setSearch: (search: string) => void
	setOrderBy: (orderBy: LibraryOrderBy) => void
	setIsDragNavigating: (isDragNavigating: boolean) => void
}

export const useLibraryStore = create<LibraryState>((set, get) => ({
	mode: 'list',
	search: '',
	filter: null,
	orderBy: 'timestamp',
	currentFolderId: null,
	currentFolderName: 'Your Library',
	navigationStack: [],
	isDragNavigating: false,

	openFolder: (id: string, name: string) => {
		const { currentFolderId, currentFolderName } = get()

		set((state) => ({
			navigationStack: [...state.navigationStack, { id: currentFolderId, name: currentFolderName }],
			currentFolderId: id,
			currentFolderName: name,
		}))
	},

	goBack: () => {
		const { navigationStack } = get()
		if (navigationStack.length === 0) return

		const previous = navigationStack[navigationStack.length - 1]
		const newStack = navigationStack.slice(0, -1)

		set({
			navigationStack: newStack,
			currentFolderId: previous.id,
			currentFolderName: previous.name,
		})
	},

	canGoBack: () => get().navigationStack.length > 0,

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

	setIsDragNavigating: (isDragNavigating) => set({ isDragNavigating }),
}))

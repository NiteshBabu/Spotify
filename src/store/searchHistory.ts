import { create } from 'zustand'

interface SearchHistoryState {
	history: string[]
	push: (item: string) => void
	pop: (item: string) => void
	init: () => void
	clear: () => void
}

export const useSearchHistory = create<SearchHistoryState>((set, get) => ({
	history: [],

	init: () => {
		const saved = JSON.parse(localStorage.getItem('search-history') || '[]')
		set({ history: saved })
	},

	push: (item) => {
		const old = get().history
		const updated = [item, ...old.filter((h) => h.id !== item.id)]

		localStorage.setItem('search-history', JSON.stringify(updated))
		set({ history: updated })
	},
	pop: (item) => {
		const old = get().history
		const updated = [...old.filter((h) => h !== item)]

		localStorage.setItem('search-history', JSON.stringify(updated))
		set({ history: updated })
	},

	clear: () => {
		localStorage.setItem('search-history', JSON.stringify([]))
		set({ history: [] })
	},
}))

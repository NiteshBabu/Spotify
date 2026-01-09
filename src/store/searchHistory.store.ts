import { IEntityType } from '@/interfaces/spotify'
import { create } from 'zustand'

interface SearchHistory {
	id: string
	type: IEntityType
	href: string
	image: string
	title: string
	subtitles: {
		text: string
	}[]
}
interface SearchHistoryState {
	history: SearchHistory[]
	push: (item: any) => void
	pop: (item: any) => void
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

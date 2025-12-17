import { create } from 'zustand'

interface NavigationState {
	backStack: string[]
	forwardStack: string[]
	current: string | null
	isHistoryNavigation: Boolean

	navigate: (path: string) => void
	goBack: () => string | null
	goForward: () => string | null
	reset: () => void
	startHistoryNavigation: () => void
	endHistoryNavigation: () => void
}

export const useNavigationHistory = create<NavigationState>((set, get) => ({
	backStack: [],
	forwardStack: [],
	current: null,
	isHistoryNavigation: false,

	startHistoryNavigation: () => set({ isHistoryNavigation: true }),
	endHistoryNavigation: () => set({ isHistoryNavigation: false }),

	navigate: (path) => {
		const { isHistoryNavigation, current, backStack, forwardStack } = get()

		if (isHistoryNavigation) return

		if (current) {
			set({
				backStack: [...backStack, current],
			})
		}

		set({ current: path })
	},

	goBack: () => {
		const { backStack, forwardStack, current } = get()

		if (backStack.length === 0) return null

		const prev = backStack[backStack.length - 1]

		set({
			backStack: backStack.slice(0, -1),
			forwardStack: current ? [...forwardStack, current] : forwardStack,
			current: prev,
		})

		return prev
	},

	goForward: () => {
		const { forwardStack, backStack, current } = get()

		if (forwardStack.length === 0) return null

		const next = forwardStack[forwardStack.length - 1]

		set({
			forwardStack: forwardStack.slice(0, -1),
			backStack: current ? [...backStack, current] : backStack,
			current: next,
		})

		return next
	},

	reset: () => {
		set({
			backStack: [],
			forwardStack: [],
			current: '/',
		})
	},
}))

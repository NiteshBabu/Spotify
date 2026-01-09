import { useLayoutStore } from '@/store/layout.store'
import { useNavigationHistory } from '@/store/navigtionHistory.store'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

export default function BackForwardButtons() {
	const pathname = usePathname()
	const {
		navigate,
		startHistoryNavigation,
		endHistoryNavigation,
		goBack,
		goForward,
		backStack,
		forwardStack,
	} = useNavigationHistory()
	const router = useRouter()
	const { collapseLibrary } = useLayoutStore()

	useEffect(() => {
		if (!pathname) return
		navigate(pathname)
		collapseLibrary()
		endHistoryNavigation()
	}, [pathname])

	const canGoBack = backStack.length > 0
	const canGoForward = forwardStack.length > 0

	return (
		<div className='flex items-center gap-1'>
			<button
				onClick={() => {
					const path = goBack()
					startHistoryNavigation()
					if (path) router.push(path)
				}}
				disabled={!canGoBack}
				className='rounded-full flex items-center justify-center text-[--text-primary] cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed  opacity-80 hover:scale-120 hover:opacity-100 focus-within:opacity-100 duration-200'>
				<ChevronLeft size={35} className='stroke-[1.5px]' />
			</button>

			<button
				onClick={() => {
					const path = goForward()
					startHistoryNavigation()
					if (path) router.push(path)
				}}
				disabled={!canGoForward}
				className='rounded-full flex items-center justify-center text-[--text-primary] cursor-pointer disabled:opacity-35 disabled:cursor-not-allowed opacity-80 hover:scale-120 hover:opacity-100 focus-within:opacity-100 duration-200'>
				<ChevronRight size={35} className='stroke-[1.5px]' />
			</button>
		</div>
	)
}

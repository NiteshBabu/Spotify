'use client'

import { useNavigationHistory } from '@/store/navigtionHistory'
import { BellIcon, HomeIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import BackForwardButtons from './BackForwardButtons'
import Search from './Search'
export default function Header() {
	const {
		goBack,
		goForward,
		backStack,
		forwardStack,
		reset,
		startHistoryNavigation,
	} = useNavigationHistory()

	const pathname = usePathname()

	return (
		<header className='flex items-center justify-between px-4 py-2.5'>
			<BackForwardButtons />
			<div className='flex items-center gap-2 flex-1 max-w-[550px] ml-35'>
				<Link
					href='/'
					onClick={() => {
						reset()
						startHistoryNavigation()
					}}
					className='w-13 h-13 rounded-full bg-elevated flex items-center justify-center hover:bg-elevated-secondary hover:scale-105 duration-300'>
					<HomeIcon />
				</Link>
				<Search />
			</div>
			<div className='flex items-center gap-4'>
				<button className='px-5 py-1 rounded-full bg-white text-black font-medium text-sm hover:scale-105'>
					Explore Premium
				</button>

				<button className='relative'>
					<BellIcon />
					<span className='absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full'></span>
				</button>

				<div className='w-9 h-9 rounded-full bg-[#7b5cff] flex items-center justify-center text-black font-semibold'>
					N
				</div>
			</div>
		</header>
	)
}

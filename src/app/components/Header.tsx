'use client'

import {
	BellIcon,
	ChevronLeftIcon,
	ChevronRightIcon,
	HomeIcon,
	SearchIcon,
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
export default function Header() {
	const [canGoBack, setCanGoBack] = useState(false)
	const [canGoForward, setCanGoForward] = useState(false)

	useEffect(() => {
		setCanGoBack(window.history.length > 1)
		setCanGoForward(!!window.history.state)

		const update = () => {
			setCanGoBack(window.history.length > 1)
			setCanGoForward(!!window.history.state)
		}

		console.log(canGoBack, canGoForward)

		window.addEventListener('popstate', update)
		return () => window.removeEventListener('popstate', update)
	}, [])

	const router = useRouter()

	return (
		<header className='flex items-center justify-between px-4 py-3'>
			<div className='flex items-center gap-3'>
				<button
					onClick={() => window.history.back()}
					disabled={canGoBack}
					className='w-8 h-8 rounded-full bg-[--elevated] flex items-center justify-center text-[--text-primary] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'>
					<ChevronLeftIcon />
				</button>

				<button
					onClick={() => window.history.forward()}
					disabled={canGoForward}
					className='w-8 h-8 rounded-full bg-[--elevated] flex items-center justify-center text-[--text-primary] cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed'>
					<ChevronRightIcon />
				</button>
			</div>

			<div className='flex items-center gap-2 flex-1 max-w-[600px] ml-16'>
				<Link
					href='/'
					className='w-13 h-13 rounded-full bg-elevated flex items-center justify-center opacity-80 hover:opacity-100 hover:scale-105 duration-300'>
					<HomeIcon />
				</Link>

				<div className='flex items-center flex-1 outline-none border-2 border-transparent rounded-full px-4 h-13 bg-elevated/60 hover:bg-elevated hover:border-primary focus-within:border-primary focus-within:bg-elevated duration-300 group'>
					<SearchIcon className='opacity-60 group-hover:opacity-100 duration-300' />
					<input
						type='text'
						placeholder='What do you want to play?'
						className='bg-transparent outline-none text-primary w-full ml-3 placeholder:text-secondary font-semibold text-base'
					/>
				</div>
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

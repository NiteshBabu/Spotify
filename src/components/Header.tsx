'use client'

import { useNavigationHistory } from '@/store/navigtionHistory.store'
import { SignInButton, UserButton, useUser } from '@clerk/nextjs'
import { BellIcon, HomeIcon } from 'lucide-react'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import BackForwardButtons from '../app/(ui)/components/BackForwardButtons'
import Search from '../app/(ui)/components/Search'
import { SpotifyLogo } from './icons'
import { SpotifyButton } from './ui/SpotifyButtons'

export default function Header() {
	const { reset, startHistoryNavigation } = useNavigationHistory()

	const goHome = () => {
		reset()
		startHistoryNavigation()
	}

	return (
		<header className='flex items-center justify-between px-4 py-2'>
			<div className='flex items-center gap-6'>
				<Link href='/' aria-label='Spotify Home'>
					<SpotifyLogo className='h-8 w-8 fill-white' />
				</Link>

				<div className='hidden md:block'>
					<BackForwardButtons />
				</div>
			</div>

			<div className='hidden md:flex max-w-[550px] flex-1 items-center gap-2'>
				<Link
					href='/'
					onClick={goHome}
					className='flex h-12 w-12 items-center justify-center rounded-full bg-elevated transition hover:scale-105 hover:bg-elevated-secondary'
					aria-label='Home'>
					<HomeIcon />
				</Link>

				<Search />
			</div>

			<div className='flex items-center gap-4'>
				<SpotifyButton buttonType='clear' aria-label='Notifications' title='Coming Soon' disabled>
					<BellIcon className='-rotate-35' size={20} />
					<span className='sr-only'>Unread notifications</span>
				</SpotifyButton>
				<UserSection />
			</div>
		</header>
	)
}

const UserSection = () => {
	const { isSignedIn, isLoaded } = useUser()
	const [mounted, setMounted] = useState(false)

	useEffect(() => {
		setMounted(true)
	}, [])


	if (!mounted || !isLoaded) {
		return (
			<div className='h-10 w-10 md:h-12 md:w-12 rounded-full bg-elevated animate-pulse' />
		)
	}

	return isSignedIn ? (
		<UserButton />
	) : (
		<SignInButton>
			<SpotifyButton
				buttonType='premium'
				className='px-8 py-3 text-base font-bold'>
				Log in
			</SpotifyButton>
		</SignInButton>
	)
}

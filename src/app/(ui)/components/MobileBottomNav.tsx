'use client'

import { Sheet, SheetContent } from '@/components/ui/sheet'
import { HomeIcon, LibraryIcon, SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import Library from './Library/Library'

export default function MobileBottomNav() {
	const pathname = usePathname()
	const [isLibraryOpen, setIsLibraryOpen] = useState(false)

	const isActive = (path: string) => {
		if (path === '/') return pathname === '/'
		return pathname?.startsWith(path)
	}

	return (
		<>
			<nav className='md:hidden fixed bottom-0 left-0 right-0 bg-black border-t border-white/10 z-40 pb-safe'>
				<div className='flex items-center justify-around h-16'>
					{/* Home */}
					<Link
						href='/'
						className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
							isActive('/') ? 'text-white' : 'text-white/60 hover:text-white'
						}`}>
						<HomeIcon size={24} />
						<span className='text-xs mt-1'>Home</span>
					</Link>

					{/* Search */}
					<Link
						href='/search'
						className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${
							isActive('/search') ? 'text-white' : 'text-white/60 hover:text-white'
						}`}>
						<SearchIcon size={24} />
						<span className='text-xs mt-1'>Search</span>
					</Link>

					{/* Library */}
					<button
						onClick={() => setIsLibraryOpen(true)}
						className='flex flex-col items-center justify-center flex-1 h-full text-white/60 hover:text-white transition-colors'>
						<LibraryIcon size={24} />
						<span className='text-xs mt-1'>Library</span>
					</button>
				</div>
			</nav>

			{/* Library Sheet */}
			<Sheet open={isLibraryOpen} onOpenChange={setIsLibraryOpen}>
				<SheetContent side='left' className='w-[85vw] p-0 border-white/10'>
					<div className='h-full overflow-hidden'>
						<Library onToggleExpand={() => setIsLibraryOpen(false)} />
					</div>
				</SheetContent>
			</Sheet>
		</>
	)
}

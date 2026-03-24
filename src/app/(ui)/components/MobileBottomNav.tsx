'use client'

import { Sheet, SheetContent, SheetTitle } from '@/components/ui/sheet'
import { HomeIcon, LibraryIcon, SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import Library from './Library/Library'
import QueueButton from './QueueButton'

export default function MobileBottomNav() {
  const pathname = usePathname()
  const [isLibraryOpen, setIsLibraryOpen] = useState(false)

  const isActive = (path: string) => {
    if (path === '/') return pathname === '/'
    return pathname?.startsWith(path)
  }

  return (
    <>
      <nav className='md:hidden fixed bottom-0 left-0 right-0 bg-black/30 backdrop-blur-lg  border-white/10 z-40 pb-safe'>
        <div className='flex items-center justify-around h-16'>
          <Link
            href='/'
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${isActive('/') ? 'text-white' : 'text-white/60 hover:text-white'
              }`}>
            <HomeIcon size={24} />
            <span className='text-xs mt-1'>Home</span>
          </Link>

          <Link
            href='/search'
            className={`flex flex-col items-center justify-center flex-1 h-full transition-colors ${isActive('/search') ? 'text-white' : 'text-white/60 hover:text-white'
              }`}>
            <SearchIcon size={24} />
            <span className='text-xs mt-1'>Search</span>
          </Link>

          <div className='flex flex-col items-center justify-center flex-1 h-full text-white/60 hover:text-white transition-colors'>
            <QueueButton />
            <span className='text-xs mt-1'>Queue</span>
          </div>

          <button
            onClick={() => setIsLibraryOpen(true)}
            className='flex flex-col items-center justify-center flex-1 h-full text-white/60 hover:text-white transition-colors'>
            <LibraryIcon size={24} />
            <span className='text-xs mt-1'>Library</span>
          </button>

        </div>
      </nav>

      <Sheet open={isLibraryOpen} onOpenChange={setIsLibraryOpen}>
        <SheetContent side='left' className='w-[90%] px-4 py-8 pt-1 pr-0 border-white/10 flex flex-col'>
          <SheetTitle className='sr-only'>Your Library</SheetTitle>
          <div className='flex-1 min-h-0'>
            <Library onToggleExpand={() => setIsLibraryOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
    </>
  )
}

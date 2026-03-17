'use client'

import { SpotifyButton } from '@/components/ui/SpotifyButtons'
import { useDebounce } from '@/hooks/useDebounce'
import { useSearchHistory } from '@/store/searchHistory.store'
import { SearchIcon } from 'lucide-react'
import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'

function Search() {
	const [query, setQuery] = useState('')
	const [isSearching, setIsSearching] = useState(false)
	const debouncedQuery = useDebounce(query, 500)
	const [open, setOpen] = useState(false)
	const pathname = usePathname()
	const router = useRouter()
	const {
		history,
		init: initHistory,
		clear: clearHistory,
		pop: popHistory,
	} = useSearchHistory()

	useEffect(() => {
		initHistory()
	}, [])

	useEffect(() => {
		const handler = (e: MouseEvent) => {
			if (!(e.target as HTMLElement).closest('#search')) {
				setOpen(false)
			}
		}
		window.addEventListener('click', handler)
		return () => window.removeEventListener('click', handler)
	}, [])

	useEffect(() => {
		const q = new URLSearchParams(window.location.search).get('q') || ''
		setQuery(q)
		setIsSearching(false)
	}, [pathname])

	useEffect(() => {
		if (!debouncedQuery && pathname.startsWith('/search')) {
			router.push(`/`)
			return
		}
		if (debouncedQuery && isSearching) {
			router.push(`/search?q=${encodeURIComponent(debouncedQuery)}`)
			setOpen(false)
		}
	}, [debouncedQuery])

	const handleSearchHistoryModal = () => {
		if (!pathname.startsWith('/search')) setOpen(true)
	}
	return (
		<div
			id='search'
			className='group/search flex items-center flex-1 outline-none border-2 border-transparent rounded-full px-4 h-12 bg-elevated hover:bg-elevated-secondary hover:border-primary focus-within:border-primary focus-within:bg-elevated-secondary duration-300 relative'>
			<SearchIcon className='opacity-60 group-hover/search:opacity-100 duration-300' />
			<input
				type='text'
				id='spotify-search'
				placeholder='What do you want to play?'
				className='bg-transparent outline-none w-full ml-3 text-base'
				onChange={(e) => {
					setQuery(e.target.value)
					setIsSearching(true)
				}}
				onFocus={handleSearchHistoryModal}
				onFocusCapture={handleSearchHistoryModal}
				autoComplete='false'
				value={query}
			/>
			{open && (
				<div className='absolute left-0 right-0 top-full mt-2 bg-elevated rounded-xl shadow-xl z-50 p-4 pr-0 max-h-90 overflow-y-auto'>
					<p className='font-bold mb-2'>Recent searches</p>

					{history.map((h) => (
						<div
							className='group flex items-center justify-between hover:bg-subtle-secondary/50 rounded-sm px-3 py-2 cursor-pointer -ml-2.5 relative'
							key={h.id}>
							<Link href={`/${h.type}s/${h.id}`} className='flex-1'>
								<div className='flex items-center gap-3 overflow-hidden'>
									<img
										src={h.image}
										alt=''
										className={`w-12 h-12 object-cover shrink-0 ${
											h.type === 'artist' ? 'rounded-full' : 'rounded-md'
										}`}
									/>
									<div className='truncate'>
										<p className='truncate text-white'>{h.title}</p>
										<div className='flex text-gray-400 items-center gap-1 font-medium'>
											<p className='text-xs capitalize'>
												{h.type === 'track' ? 'song' : h.type}
											</p>
											{h.subtitles?.[0]?.text &&
												!h.subtitles[0].text
												.toLowerCase()
												.includes(h.type) && (
												<>
													{'•'}
													<p className='text-xs truncate'>
														{h.subtitles[0].text}
													</p>
												</>
											)}
										</div>
									</div>
								</div>
							</Link>

							<button
								onClick={(e) => {
									e.stopPropagation()
									popHistory(h)
								}}
								className='opacity-0 group-hover:opacity-60 hover:opacity-100 cursor-pointer z-10 px-2 focus-within:outline-1 outline-white rounded-sm focus-within:opacity-100'>
								✕
							</button>
						</div>
					))}

					{history.length > 0 ? (
						<SpotifyButton buttonType='pill' onClick={() => clearHistory()}>
							Clear recent searches
						</SpotifyButton>
					) : (
						<p className='text-sm text-center opacity-70'>It's so empty here</p>
					)}
				</div>
			)}
		</div>
	)
}

export default Search

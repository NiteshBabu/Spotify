'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useSearch } from '@/hooks/queries/others'
import { useDebounce } from '@/hooks/useDebounce'
import { SearchIcon, XIcon } from 'lucide-react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import Albums from './components/Albums'
import Artists from './components/Artists'
import Playlists from './components/Playlists'
import Songs from './components/Songs'
import TopResultSimple from './components/TopResultSimple'

export default function SearchPage() {
	const params = useSearchParams()
	const router = useRouter()
	const urlQuery = params.get('q') || ''
	const [query, setQuery] = useState(urlQuery)
	const debouncedQuery = useDebounce(query, 500)
	const { data, isLoading } = useSearch(debouncedQuery)

	useEffect(() => {
		setQuery(urlQuery)
	}, [urlQuery])

	useEffect(() => {
		if (debouncedQuery !== urlQuery) {
			if (debouncedQuery) {
				router.push(`/search?q=${encodeURIComponent(debouncedQuery)}`)
			} else {
				router.push('/search')
			}
		}
	}, [debouncedQuery])

	const handleClear = () => {
		setQuery('')
	}

	return (
		<div className='flex flex-col gap-6 p-4 md:p-6'>
			<div className='md:hidden sticky top-0 z-10 bg-background pb-4'>
				<div className='flex items-center gap-3 px-4 h-12 bg-elevated rounded-full border-2 border-transparent focus-within:border-primary'>
					<SearchIcon className='opacity-60' size={20} />
					<input
						type='text'
						placeholder='What do you want to play?'
						className='bg-transparent outline-none w-full text-base'
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						autoFocus
					/>
					{query && (
						<button
							onClick={handleClear}
							className='opacity-60 hover:opacity-100 transition-opacity'
							aria-label='Clear search'>
							<XIcon size={20} />
						</button>
					)}
				</div>
			</div>

			{isLoading ? (
				<SpotifySearchLoader />
			) : debouncedQuery && data ? (
				<div className='flex flex-col gap-6 md:gap-20'>
					<div className='flex flex-col md:flex-row gap-4'>
						<div className='md:min-w-100'>
							<TopResultSimple data={data} query={debouncedQuery} />
						</div>
						<div className='w-full'>
							<Songs tracks={data?.tracks! as any} />
						</div>
					</div>
					<Albums albums={data?.albums} />
					<Artists artists={data?.artists} />
					<Playlists playlists={data?.playlists?.items.filter(Boolean)} />
				</div>
			) : (
				<div className='flex flex-col items-center justify-center h-[50vh] text-center'>
					<SearchIcon size={64} className='opacity-20 mb-4' />
					<p className='text-xl font-bold mb-2'>Search for songs, artists, albums, and playlists</p>
					<p className='text-white/60'>Start typing to find what you're looking for</p>
				</div>
			)}
		</div>
	)
}

function SpotifySearchLoader() {
	return (
		<div className='flex items-center justify-center h-[calc(100vh-270px)] overflow-hidden w-full my-10'>
			<SpotifyLoader />
		</div>
	)
}

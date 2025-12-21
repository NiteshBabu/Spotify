'use client'

import { useSearch } from '@/hooks/useSpotify'
import { useSearchParams } from 'next/navigation'
import Albums from './components/Albums'
import Artists from './components/Artists'
import Songs from './components/Songs'
import TopResult from './components/TopResult'

export default function SearchPage() {
	const params = useSearchParams()
	const q = params.get('q') || ''
	const { data, isLoading } = useSearch(q)

	if (isLoading) return <SpotifySearchLoader />
	return (
		data && (
			<div className='p-6 grid gap-20'>
				<div className='grid lg:flex gap-4'>
					<div className='lg:w-3/12'>
						<TopResult data={data} query={q} />
					</div>

					<div className='lg:min-w-full'>
						<Songs tracks={data?.tracks!} />
					</div>
				</div>
				<Albums albums={data?.albums!} />
				<Artists artists={data?.artists!} />
			</div>
		)
	)
}

function SpotifySearchLoader() {
	return (
		<div className='flex items-center justify-center h-[calc(100vh-270px)] overflow-hidden w-full my-10'>
			<div className='flex gap-1'>
				<span className='w-2 h-6 bg-spotify rounded-sm origin-bottom animate-bounce [animation-delay:-0.3s]' />
				<span className='w-2 h-6 bg-spotify rounded-sm origin-bottom animate-bounce [animation-delay:-0.15s]' />
				<span className='w-2 h-6 bg-spotify rounded-sm origin-bottom animate-bounce' />
				<span className='w-2 h-6 bg-spotify rounded-sm origin-bottom animate-bounce [animation-delay:-0.15s]' />
				<span className='w-2 h-6 bg-spotify rounded-sm origin-bottom animate-bounce [animation-delay:-0.3s]' />
			</div>
		</div>
	)
}

'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { useSearch } from '@/hooks/queries/others'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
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

	console.log(parseSpotifyItem(data?.playlists.items[3]))
	return (
		data && (
			<div className='flex flex-col gap-20 p-4'>
				<div className='flex gap-4'>
					<div className='w-1/4'>
						<TopResult data={data} query={q} />
					</div>
					<div className='w-3/4'>
						<Songs tracks={data?.tracks!} />
					</div>
				</div>
				<Albums albums={data?.albums} />
				<Artists artists={data?.artists} />
				<HorizontalScroller>
					{data?.playlists.items.filter(Boolean).map((p) => (
						<BrowseCard item={parseSpotifyItem(p)} key={p.id} />
					))}
				</HorizontalScroller>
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

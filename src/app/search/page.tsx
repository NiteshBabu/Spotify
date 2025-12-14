'use client'

import { useSearch } from '@/hooks/useSpotify'
import { useSearchHistory } from '@/store/searchHistory'
import { useSearchParams } from 'next/navigation'
import Songs from './components/Songs'
import TopResult from './components/TopResult'

export default function SearchPage() {
	const params = useSearchParams()
	const q = params.get('q') || ''
	const { data, isLoading } = useSearch(q)
	const { push: pushSearchHistory } = useSearchHistory()

	return (
		<div className='p-6 grid gap-20'>
			<div className='flex gap-4'>
				<div className='w-1/3'>
					<TopResult data={data} query={q} />
				</div>

				<div className='w-3/4'>
					<Songs tracks={data?.tracks} />
				</div>
			</div>
		
		</div>
	)
}

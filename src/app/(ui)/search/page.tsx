'use client'

import { SpotifyLoader } from '@/components/SpotifyLoader'
import { useSearch } from '@/hooks/queries/others'
import { useSearchParams } from 'next/navigation'
import Albums from './components/Albums'
import Artists from './components/Artists'
import Playlists from './components/Playlists'
import Songs from './components/Songs'
import TopResult from './components/TopResult'

export default function SearchPage() {
	const params = useSearchParams()
	const q = params.get('q') || ''
	const { data, isLoading } = useSearch(q)

	if (isLoading) return <SpotifySearchLoader />

	return (
		data && (
			<div className='flex flex-col gap-20 p-4'>
				<div className='flex gap-4'>
					<div className='min-w-[400px]'>
						<TopResult data={data} query={q} />
					</div>
					<div className='w-full'>
						<Songs tracks={data?.tracks! as any} />
					</div>
				</div>
				<Albums albums={data?.albums} />
				<Artists artists={data?.artists} />
				<Playlists playlists={data?.playlists?.items.filter(Boolean)} />
			</div>
		)
	)
}

function SpotifySearchLoader() {
	return (
		<div className='flex items-center justify-center h-[calc(100vh-270px)] overflow-hidden w-full my-10'>
			<SpotifyLoader />
		</div>
	)
}

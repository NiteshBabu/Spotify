'use client'

import BrowseCard from '@/components/BrowseCard'
import { ISimpleArtist } from '@/interfaces/artist'
import { musicFetch as spotifyFetch } from '@/lib/music.server'
import { LibraryItemBase, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useQueries } from '@tanstack/react-query'

export default function RelatedEntity({ entity }: { entity: ISimpleArtist[] }) {
	const relatedAlbumsQueries = useQueries({
		queries:
			entity?.map((artist) => ({
				queryFn: async () => await spotifyFetch(`/artists/${artist.id}/albums`),
				queryKey: ['spotify', 'album', artist],
				enabled: !!artist.id,
			})) ?? [],
	})
	return relatedAlbumsQueries.map(
		(query: any, indx: number) =>
			query.data?.items && (
				<section className='p-8' key={indx}>
					<h2 className='text-2xl font-bold mb-4'>
						More by
						<span className='text-3xl ml-2 font-secondary'>
							{entity?.[indx].name}
						</span>
					</h2>

					<div className='grid grid-flow-col auto-cols-[200px] gap-6 overflow-x-auto'>
						{query.data?.items.map((item: any) => (
							<BrowseCard
								item={
									{
										...parseSpotifyItem(item),
										subtitles: item.release_date.split('-')[0],
									} as LibraryItemBase
								}
							/>
						))}
					</div>
				</section>
			),
	)
}

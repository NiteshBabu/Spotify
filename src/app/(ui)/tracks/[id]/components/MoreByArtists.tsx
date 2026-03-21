'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQueries } from '@tanstack/react-query'
import Link from 'next/link'

interface MoreByArtistsProps {
	artists: IArtist[]
}

export function MoreByArtists({ artists }: MoreByArtistsProps) {
	const moreByArtists = useQueries({
		queries: artists?.map((artist) => ({
			queryFn: () => spotifyClientFetch(`/artists/${artist.id}/albums`),
			queryKey: ['spotify', 'artist', 'albums', artist.id],
			enabled: !!artist.id,
		})),
	})

	return (
		<>
			{moreByArtists.map(
				(query: any, indx: number) =>
					query.data?.items && (
						<section className='p-4 md:p-8' key={indx}>
							<h2 className='text-lg md:text-2xl font-bold mb-4'>
								More by
								<Link
									href={`/artists/${artists?.[indx].id}`}
									className='text-xl md:text-3xl ml-2 font-secondary hover:underline text-white'>
									{artists?.[indx].name}
								</Link>
							</h2>

							<HorizontalScroller>
								{query.data?.items.map((item: IAlbum, index: number) => (
									<BrowseCard
										key={index}
										item={{
											...parseSpotifyItem(item)!,
											subtitles: [{ text: item.release_date.split('-')[0] }],
										}}
									/>
								))}
							</HorizontalScroller>
						</section>
					),
			)}
		</>
	)
}

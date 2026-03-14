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
	// Filter out invalid artists and ensure we have valid data
	const validArtists = artists?.filter(artist => artist?.id && artist?.name) ?? []

	const moreByArtists = useQueries({
		queries: validArtists.map((artist) => ({
			queryFn: () => spotifyClientFetch(`/artists/${artist.id}/albums`),
			queryKey: ['spotify', 'artist', 'albums', artist.id],
			enabled: !!artist.id,
		})),
	})

	if (!validArtists.length) {
		return null
	}

	return (
		<>
			{moreByArtists.map(
				(query: any, indx: number) =>
					query.data?.items?.length > 0 && validArtists[indx] && (
						<section className='p-8' key={validArtists[indx].id}>
							<h2 className='text-2xl font-bold mb-4'>
								More by
								<Link
									href={`/artists/${validArtists[indx].id}`}
									className='text-3xl ml-2 font-secondary hover:underline text-white'>
									{validArtists[indx].name}
								</Link>
							</h2>

							<HorizontalScroller>
								{query.data?.items.map((item: IAlbum, index: number) => (
									<BrowseCard
										key={index}
										item={{
											...parseSpotifyItem(item)!,
											subtitles: [{ text: item.release_date?.split('-')[0] ?? '' }],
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

'use client'

import BrowseCard from '@/components/BrowseCard'
import TracklistTable from '@/components/TracklistTable'
import { albumsQuery, tracksQuery } from '@/hooks/queries'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useQueries } from '@tanstack/react-query'
import { useParams } from 'next/navigation'
import { AlbumTopSection } from './components/AlbumTopSection'

export default function AlbumPage() {
	const { id } = useParams()
	const { data: album, isFetching } = albumsQuery.useAlbum(id as string)
	const artists = album?.artists ?? []

	const { data: tracks, isFetching: tracksIsFetching } = tracksQuery.useTracks(
		album?.tracks.items.map((item) => item.id)!
	)
	const relatedAlbumsQueries = useQueries({
		queries:
			artists.map((artist) => ({
				queryFn: async () =>
					await spotifyClientFetch(`/artists/${artist.id}/albums`),
				queryKey: ['spotify', 'artist', 'albums', artist.id],
				enabled: !!artist.id,
			})) ?? [],
	})

	return (
		<>
			{album && tracks?.tracks && (
				<AlbumTopSection album={album} tracks={tracks.tracks} />
			)}

			<section className='p-8 relative'>
				<div
					className='absolute inset-0 bg-cover bg-top brightness-[.4] blur-[159px] z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}></div>
				<div className='z-10 relative'>
					<TracklistTable
						tracks={tracks?.tracks}
						isFetching={tracksIsFetching}
					/>
				</div>
			</section>
			{relatedAlbumsQueries.map(
				(query: any, indx: number) =>
					query.data &&
					query.data.items && (
						<section className='p-8' key={indx}>
							<h2 className='text-2xl font-bold mb-4'>
								More by
								<span className='text-3xl ml-2 font-secondary'>
									{artists?.[indx].name}
								</span>
							</h2>

							<div className='grid grid-flow-col auto-cols-[200px] overflow-x-auto'>
								{query.data?.items.map((item: IAlbum, index: number) => (
									<BrowseCard
										key={index}
										item={{
											...parseSpotifyItem(item)!,
											subtitles: [{ text: item.release_date?.split('-')[0] ?? '' }],
										}}
									/>
								))}
							</div>
						</section>
					)
			)}
		</>
	)
}


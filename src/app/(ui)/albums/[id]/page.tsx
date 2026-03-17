import BrowseCard from '@/components/BrowseCard'
import { SpotifyLoader } from '@/components/SpotifyLoader'
import TracklistTable from '@/components/TracklistTable'
import { IAlbum } from '@/interfaces/albums'
import { IPagination } from '@/interfaces/pagination'
import { ITrack } from '@/interfaces/track'
import { musicFetch as spotifyFetch } from '@/lib/music.server'
import { LibraryTrackItem, parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { Suspense } from 'react'
import { AlbumTopSection } from './components/AlbumTopSection'

export default async function Page({ params }: { params: { id: string } }) {
	const { id } = await params

	const album = await spotifyFetch<IAlbum>(`/albums/${id}`)

	// Safety check for album data
	if (!album) {
		return (
			<div className='p-8 text-center'>
				<h1 className='text-4xl font-bold mb-4'>Album Not Found</h1>
				<p className='text-neutral-400'>The requested album could not be found.</p>
			</div>
		)
	}

	const tracks = (album?.tracks?.items || []) as (ITrack &
		LibraryTrackItem & { type: 'track' })[]
	
	const albumImage = album?.images?.[0]?.url || 'https://via.placeholder.com/300x300.png?text=Album'

	return (
		<>
			<AlbumTopSection album={album} tracks={tracks} />

			<section className='p-8 relative'>
				<div
					className='absolute inset-0 bg-cover bg-top brightness-[.4] blur-[159px] z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${albumImage})`,
					}}></div>
				<div className='z-10 relative'>
					<TracklistTable
						tracks={tracks.map(t => ({ ...t, album: { images: [{ url: albumImage }] } }))}
					/>
				</div>
			</section>

			<Suspense
				fallback={
					<div className='grid place-content-center h-full'>
						<SpotifyLoader />
					</div>
				}>
				<RelatedAlbums album={album} />
			</Suspense>
		</>
	)
}

async function RelatedAlbums({ album }: { album: IAlbum }) {
	const artists = album?.artists ?? []

	const relatedAlbums = await Promise.all(
		artists.map((artist) =>
			spotifyFetch<IPagination<IAlbum>>(`/artists/${artist.id}/albums`)
		)
	)

	return (
		<>
			{relatedAlbums.map(
				(data, indx) =>
					data &&
					data.items && (
						<section className='p-8' key={indx}>
							<h2 className='text-2xl font-bold mb-4'>
								More by
								<span className='text-3xl ml-2 font-secondary'>
									{artists?.[indx].name}
								</span>
							</h2>

							<div className='grid grid-flow-col auto-cols-[200px] overflow-x-auto'>
								{data?.items.map((item: IAlbum, index: number) => (
									<BrowseCard
										key={index}
										item={{
											...parseSpotifyItem(item)!,
											subtitles: [{ text: item.release_date.split('-')[0] }],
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


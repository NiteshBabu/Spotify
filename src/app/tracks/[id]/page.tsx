'use client'

import BrowseCard from '@/components/BrowseCard'
import TracklistTable from '@/components/TracklistTable'
import { useAlbum, useAlbumsByArtist, useTrack } from '@/hooks/useSpotify'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { useParams } from 'next/navigation'

export default function TrackPage() {
	const { id } = useParams()

	const { data: track, isLoading: trackIsLoading } = useTrack(id as string)
	const { data: album, isLoading: albumIsLoading } = useAlbum(track?.album.id)
	const { data: moreByArtist, isLoading: moreByArtistIsLoading } =
		useAlbumsByArtist(track?.artists[0].id)

	console.log({ moreByArtist })

	return (
		<div>
			<div className='relative w-full overflow-hidden'>
				<div
					className='absolute inset-0 bg-cover bg-center blur-3xl'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}
				/>
				<div className='absolute inset-0 bg-black/50 mix-blend-multiply'></div>

				<div className='relative z-10 h-full flex items-end px-8 py-10 space-y-12'>
					<div className='flex gap-8 items-end'>
						<div className='relative w-60 h-60'>
							<img
								src={track?.album.images[0].url}
								alt={track?.name}
								className='rounded shadow-lg object-cover'
							/>
						</div>

						<div className='flex flex-col justify-end'>
							<p className='uppercase text-sm font-semibold text-neutral-400'>
								Track
							</p>

							<h1 className='text-5xl font-bold mt-2'>{track?.name}</h1>

							<p className='text-lg mt-3 text-neutral-300'>
								{track?.artists.map((a: any) => a.name).join(', ')}
							</p>

							<div className='flex items-center gap-4 mt-6'>
								<button className='px-6 py-2 bg-green-500 rounded-full text-black font-semibold hover:scale-105 transition'>
									Play
								</button>

								<button className='text-neutral-300 hover:text-white transition text-xl'>
									♡
								</button>

								<button className='text-neutral-300 hover:text-white transition text-2xl'>
									⋯
								</button>
							</div>
						</div>
					</div>
				</div>
			</div>

			<section className='p-8'>
				<h2 className='text-2xl font-bold mb-4'>In the Album</h2>
				<div className='rounded-xl -ml-4'>
					<TracklistTable tracks={album?.tracks.items} />
				</div>
			</section>

			<section className='p-8'>
				<h2 className='text-2xl font-bold mb-4'>
					More by {track?.artists[0].name}
				</h2>

				<div className='grid grid-cols-[repeat(auto-fit,minmax(200px,1fr))] gap-6'>
					{moreByArtist?.items.slice(0, 6).map((item: any) => (
						<BrowseCard
							item={{
								...parseSpotifyItem(item),
								subtitle: item.release_date.split('-')[0],
							}}
						/>
					))}
				</div>
			</section>

			{/** ---------------- YOU MIGHT ALSO LIKE ---------------- **/}
			{/* <section>
				<h2 className='text-2xl font-bold mb-4'>You might also like</h2>

				<div className='grid grid-cols-6 gap-6'>
					{recommendations.tracks.slice(0, 6).map((item: any) => (
						<div key={item.id} className='group cursor-pointer'>
							<div className='relative w-full aspect-square'>
								<Image
									src={item.album.images[0].url}
									alt={item.name}
									fill
									className='rounded-lg object-cover group-hover:opacity-80 transition'
								/>
							</div>

							<p className='mt-3 font-medium truncate'>{item.name}</p>
							<p className='text-neutral-400 text-sm truncate'>
								{item.artists.map((a: any) => a.name).join(', ')}
							</p>
						</div>
					))}
				</div>
			</section> */}
		</div>
	)
}

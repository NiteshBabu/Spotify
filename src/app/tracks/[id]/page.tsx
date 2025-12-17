'use client'

import BrowseCard from '@/components/BrowseCard'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import { useAlbum, useAlbumsByArtist, useTrack } from '@/hooks/useSpotify'
import { IArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function TrackPage() {
	const { id } = useParams()

	const { data: track, isFetching: trackIsFetching } = useTrack(id as string)
	const { data: album, isFetching: albumIsFetching } = useAlbum(track?.album.id)
	const { data: moreByArtist, isFetching: moreByArtistIsFetching } =
		useAlbumsByArtist(track?.artists[0].id)

	return (
		<div>
			<div className='relative w-full overflow-hidden h-[30rem]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-50'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}
				/>
				<div className='absolute bottom-0 left-0 right-0 h-30 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex items-end px-8 py-10'>
					<div className='flex gap-8 items-end'>
						<SkeletonWrapper isFetching={trackIsFetching}>
							<img
								src={track?.album.images[0].url}
								alt={track?.name}
								className='rounded shadow-lg object-cover w-60 h-60'
							/>
						</SkeletonWrapper>
						<div className='flex flex-col justify-end'>
							<p className='uppercase text-sm font-semibold text-neutral-400 font-secondary'>
								Song
							</p>

							<SkeletonWrapper
								isFetching={trackIsFetching}
								className='w-[80ch] h-14 mt-2'>
								<h1 className='text-6xl font-secondary mt-2 font-secondary'>
									{track?.name}
								</h1>
							</SkeletonWrapper>

							<SkeletonWrapper
								isFetching={trackIsFetching}
								className='w-[40ch] h-5 mt-1'>
								<p className='text-lg mt-1 text-neutral-300'>
									{track?.artists.map((a: IArtist) => (
										<Link
											href={`/artists/${a.id}`}
											className="after:content-[','] last:after:content-[''] font-secondary "
											key={a.id}>
											{a.name}
										</Link>
									))}
								</p>
							</SkeletonWrapper>

							<div className='flex items-center gap-4 mt-6'>
								<button className='px-6 py-2 bg-spotify rounded-full text-black font-semibold hover:scale-105 transition'>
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
				</section>
			</div>
			<section className='p-8 relative'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-[.3] blur-3xl z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}></div>
				<div className='z-10 relative'>
					<h2 className='text-md font-bold mb-4'>
						In the Album{' '}
						<span className='text-2xl ml-2 font-secondary'>{album?.name}</span>
					</h2>
					<div className='rounded-xl -ml-4'>
						<TracklistTable
							tracks={album?.tracks.items.map((t) => ({
								...t,
								album,
							}))}
							isFetching={albumIsFetching}
						/>
					</div>
				</div>
			</section>

			<section className='p-8'>
				<h2 className='text-2xl font-bold mb-4'>
					More by {track?.artists[0].name}
				</h2>

				<div className='grid grid-flow-col auto-cols-[200px] gap-6 overflow-x-auto'>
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
		</div>
	)
}

export const runtime = 'edge'

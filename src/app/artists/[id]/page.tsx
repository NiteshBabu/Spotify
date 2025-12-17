'use client'

import BrowseCard from '@/components/BrowseCard'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import {
	useAlbumsByArtist,
	useArtist,
	useTopTracksByArtist,
} from '@/hooks/useSpotify'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import ArtistOverviewPanel from './components/ArtistOverviewPanel'

export default function ArtistPage() {
	const params = useParams()
	const id = params.id as string

	const { data: artist, isFetching: artistIsFetching } = useArtist(id)
	const { data: topTracks, isFetching: topTracksIsFetching } =
		useTopTracksByArtist(id)
	const { data: albums, isFetching: albumsIsFetching } = useAlbumsByArtist(id)
	// const albums = spotifyClientFetch(
	// 	`/artists/${params.id}/albums?include_groups=album,single&limit=30`
	// )
	return (
		<>
			<div className='relative w-full overflow-hidden h-[30rem]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-60'
					style={{
						backgroundImage: `url(${artist?.images[0].url})`,
					}}></div>
				<div className='absolute bottom-0 left-0 right-0 h-50 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex px-8 py-10 gap-5 items-end'>
					<SkeletonWrapper
						isFetching={artistIsFetching}
						className='rounded-full'>
						<img
							src={artist?.images?.[0]?.url}
							alt={artist?.name}
							className='w-60 h-60 object-cover rounded-full shadow-2xl'
						/>
					</SkeletonWrapper>

					<div className='flex flex-col'>
						<SkeletonWrapper
							isFetching={artistIsFetching}
							className='w-[60ch] h-20'>
							<h1 className='text-8xl font-bold tracking-tight font-secondary'>
								{artist?.name}
							</h1>
						</SkeletonWrapper>

						<SkeletonWrapper
							isFetching={artistIsFetching}
							className='w-[30ch] h-5 mt-4'>
							<p className='text-neutral-300 mt-4'>
								<span className='font-bold'>
									{artist?.followers.total.toLocaleString()}
								</span>{' '}
								followers{' '}
								{artist?.genres?.length! > 0 && (
									<> • {artist?.genres?.join(', ')}</>
								)}
							</p>
						</SkeletonWrapper>

						{/* <div className='flex items-center gap-4 mt-6'>
							<button className='px-8 py-3 bg-spotify rounded-full text-black font-semibold text-lg hover:scale-105 transition'>
								Play
							</button>

							<button className='text-neutral-300 hover:text-white transition text-3xl'>
								♡
							</button>
							<button className='text-neutral-300 hover:text-white transition text-3xl'>
								⋯
							</button>
						</div> */}
					</div>
				</section>
			</div>

			<section className='relative p-8'>
				<div
					className='absolute inset-0 bg-cover bg-top brightness-[.4] blur-[159px] z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${artist?.images[0].url})`,
					}}></div>
				<div className='z-10 relative'>
					<h2 className='text-2xl font-bold mb-4'>Popular</h2>

					<TracklistTable tracks={topTracks?.tracks} />
				</div>
			</section>

			<section className='px-8 mt-12'>
				<h2 className='text-2xl font-bold mb-4'>Discography</h2>

				<div className='grid grid-flow-col auto-cols-[150px] md:auto-cols-[200px] gap-6 overflow-x-auto'>
					{albums?.items.map((album: IAlbum) => (
						<BrowseCard
							item={{
								...parseSpotifyItem(album),
								subtitle: album.release_date.split('-')[0],
							}}
						/>
					))}
				</div>
			</section>

			<section className='px-8 mt-12 mb-16'>
				<h2 className='text-2xl font-bold mb-4'>Gallery</h2>
				<ArtistGallery
					images={albums?.items.map((item) => item.images[0] as any) || []}
				/>
			</section>
			<section className='px-8 mt-12 mb-16'>
				<ArtistOverviewPanel artist={artist} />
			</section>
		</>
	)
}

export function ArtistGallery({ images }: { images: any[] }) {
	const [open, setOpen] = useState(false)
	const [active, setActive] = useState(0)

	function openModal(i: number) {
		setActive(i)
		setOpen(true)
	}

	return (
		<>
			<div className='grid grid-flow-col auto-cols-[200px] gap-4 overflow-x-auto pb-4'>
				{images
					?.sort(() => Math.random() - 0.5)
					.map((img, indx) => (
						<div
							key={indx}
							className='relative w-full aspect-square cursor-pointer group'
							onClick={() => openModal(indx)}>
							<img
								src={img.url}
								alt="Singer's Image"
								className='object-cover rounded-lg group-hover:opacity-80 transition fill'
							/>
						</div>
					))}
			</div>

			{open && (
				<div
					className='fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center'
					onClick={() => setOpen(false)}>
					<div className='relative w-[70vw] h-[70vh] '>
						<img
							src={images[active].url}
							alt='Singer'
							className='object-contain rounded-lg m-auto'
						/>
					</div>

					<button
						onClick={(e) => {
							e.stopPropagation()
							setActive((active - 1 + images.length) % images.length)
						}}
						className='group absolute left-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
						<ArrowLeftIcon className='group-hover:stroke-spotify' />
					</button>

					<button
						onClick={(e) => {
							e.stopPropagation()
							setActive((active + 1) % images.length)
						}}
						className='group absolute right-10 text-4xl text-white hover:scale-110 duration-300 bg-elevated rounded-full p-2 cursor-pointer'>
						<ArrowRightIcon className='group-hover:stroke-spotify' />
					</button>
				</div>
			)}
		</>
	)
}

export const runtime = 'edge'

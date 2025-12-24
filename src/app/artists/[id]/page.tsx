'use client'

import BrowseCard from '@/components/BrowseCard'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'

import HorizontalScroller from '@/components/HorizontalScroller'
import { artistsMutation } from '@/hooks/mutations'
import { artistsQuery, tracksQuery } from '@/hooks/queries'
import { IAlbum } from '@/interfaces/albums'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { getfollowedArtists } from '@/lib/user.action'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import { useParams } from 'next/navigation'
import { useMemo, useState } from 'react'
import ArtistOverviewPanel from './components/ArtistOverviewPanel'

export default function ArtistPage() {
	const params = useParams()
	const id = params.id as string

	const { data: artist, isFetching: artistIsFetching } =
		artistsQuery.useArtist(id)
	const { data: topTracks, isFetching: topTracksIsFetching } =
		artistsQuery.useTopTracksByArtist(id)
	const { data: albums, isFetching: albumsIsFetching } =
		artistsQuery.useAlbumsByArtist(id)

	const { data: likedSongs } = tracksQuery.useLikedSongs()
	const { data: followedArtists, isLoading: followedArtistsIsFetching } =
		useQuery({
			queryFn: getfollowedArtists,
			queryKey: ['spotify', 'followed-artists'],
			select: (d) => d.map((item) => item.artistId),
		})
	const isFollowing = !!(artist?.id && followedArtists?.includes(artist.id))

	const artistId = artist?.id
	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(
		artistId,
		isFollowing
	)

	return (
		<>
			<div className='relative w-full overflow-hidden h-[30rem]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-60'
					style={{
						backgroundImage: `url(${artist?.images[0].url})`,
					}}></div>
				<div className='absolute bottom-0 left-0 right-0 h-50 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex px-5 py-10 gap-5 items-end'>
					<SkeletonWrapper
						isFetching={artistIsFetching}
						className='rounded-full'>
						<img
							src={artist?.images?.[0]?.url}
							alt={artist?.name}
							className='w-60 h-60 object-cover rounded-full shadow-2xl'
						/>
					</SkeletonWrapper>

					<div className='flex flex-col gap-4'>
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
						<SkeletonWrapper
							isFetching={followedArtistsIsFetching}
							className='rounded-full w-[10ch]'>
							<SpotifyButton
								className={cn(
									'w-fit transition-colors duration-300',
									isFollowing && 'bg-spotify'
								)}
								type='outline'
								onClick={() => followUnfollowToggle.mutate()}
								disabled={followUnfollowToggle.isPending}>
								{isFollowing ? 'Following' : 'Follow'}
							</SpotifyButton>
						</SkeletonWrapper>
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

					<TracklistTable
						tracks={topTracks?.tracks}
						likedSongs={likedSongs ?? []}
						isFetching={topTracksIsFetching}
					/>
				</div>
			</section>

			<section className='px-8 mt-12'>
				<h2 className='text-2xl font-bold mb-4'>Discography</h2>
				<HorizontalScroller>
					{albums?.items.map((album: IAlbum, index) => (
						<BrowseCard
							key={index}
							item={{
								...parseSpotifyItem(album)!,
								subtitles: [{ text: album.release_date.split('-')[0] }],
							}}
						/>
					))}
				</HorizontalScroller>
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
	const shuffledImage = useMemo(
		() => [...images].sort(() => Math.random() - 0.5),
		[images]
	)
	return (
		<>
			<HorizontalScroller>
				{shuffledImage.map((img, indx) => (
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
			</HorizontalScroller>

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

// export const runtime = 'edge'

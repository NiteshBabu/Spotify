'use client'

import BrowseCard from '@/components/BrowseCard'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import { SpotifyButton } from '@/components/ui/SpotifyButtons'

import HorizontalScroller from '@/components/HorizontalScroller'
import { Dialog, DialogTrigger } from '@/components/ui/dialog'
import { artistsMutation } from '@/hooks/mutations'
import { artistsQuery } from '@/hooks/queries'
import { IAlbum } from '@/interfaces/albums'
import { getFollowedArtists } from '@/lib/dal/artist.action'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { cn } from '@/lib/utils'
import { useQuery } from '@tanstack/react-query'
import { ArrowLeftIcon, ArrowRightIcon } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useState } from 'react'
import { ArtistAboutModalContent } from './components/ArtistAboutModalContent'
import ArtistOverviewPanel from './components/ArtistOverviewPanel'

export default function ArtistPage() {
	const params = useParams()
	const id = params.id as string

	const { data: artist, isPending: artistIsPending } =
		artistsQuery.useArtist(id)
	const { data: topTracks, isPending: topTracksIsPending } =
		artistsQuery.useTopTracksByArtist(id)
	const { data: albums, isPending: albumsIsFetching } =
		artistsQuery.useAlbumsByArtist(id)

	const { data: followedArtists, isFetching: followedArtistsIsFetching } =
		useQuery({
			queryFn: getFollowedArtists,
			queryKey: ['spotify', 'followed-artists'],
			select: (d) => d.map((item) => item.artistId),
		})
	const isFollowing = !!(artist?.id && followedArtists?.includes(artist.id))

	const artistId = artist?.id
	const followUnfollowToggle = artistsMutation.useFollowUnfollowToggle(artistId)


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
						isFetching={artistIsPending}
						className='rounded-full'>
						<img
							src={artist?.images?.[0]?.url}
							alt={artist?.name}
							className='w-60 h-60 object-cover rounded-full shadow-2xl'
						/>
					</SkeletonWrapper>

					<div className='flex flex-col gap-4'>
						<SkeletonWrapper
							isFetching={artistIsPending}
							className='w-[60ch] h-20'>
							<h1 className='text-8xl font-bold tracking-tight font-secondary'>
								{artist?.name}
							</h1>
						</SkeletonWrapper>

						<SkeletonWrapper
							isFetching={artistIsPending}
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
								className={cn(isFollowing && 'bg-spotify')}
								buttonType='outline'
								onClick={() =>
									followUnfollowToggle.mutate(
										isFollowing ? 'unfollow' : 'follow'
									)
								}
								disabled={followUnfollowToggle.isPending}>
								{isFollowing ? 'Following' : 'Follow'}
							</SpotifyButton>
						</SkeletonWrapper>
					</div>
				</section>
			</div>

			{/* Popular Tracks */}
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
						isFetching={topTracksIsPending}
					/>
				</div>
			</section>

			{/* Discography */}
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

			{artist && (
				<section className='px-8 mt-12 mb-16'>
					<Dialog>
						<DialogTrigger>
							<ArtistOverviewPanel artist={artist} />
						</DialogTrigger>
						<ArtistAboutModalContent artist={artist} />
					</Dialog>
				</section>
			)}

			{artist?.relatedContent && (
				<>
					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>
							Featuring {artist?.name}
						</h2>
						<HorizontalScroller>
							{artist?.relatedContent.featuring?.items.map((playlist) => (
								<BrowseCard
									key={playlist.id}
									item={{
										...parseSpotifyItem({
											...playlist,
											type: 'playlist',
											trackCount: 0,
											image: playlist.images.items?.[0].sources[0].url,
										})!,
										subtitles: [{ text: playlist.description }],
									}}
								/>
							))}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>Discovered on</h2>
						<HorizontalScroller>
							{artist?.relatedContent.discoveredOn?.items.map((playlist) => (
								<BrowseCard
									key={playlist.id}
									item={{
										...parseSpotifyItem({
											...playlist,
											type: 'playlist',
											trackCount: 0,
											image: playlist.images.items?.[0].sources[0].url,
										})!,
										subtitles: [{ text: playlist.description }],
									}}
								/>
							))}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>Artist Playlists</h2>
						<HorizontalScroller>
							{artist?.relatedContent.discoveredOn?.items.map((playlist) => (
								<BrowseCard
									key={playlist.id}
									item={{
										...parseSpotifyItem({
											...playlist,
											type: 'playlist',
											trackCount: 0,
											image: playlist.images.items?.[0].sources[0].url,
										})!,
										subtitles: [{ text: playlist.description }],
									}}
								/>
							))}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12'>
						<h2 className='text-2xl font-bold mb-4'>Fans also like</h2>
						<HorizontalScroller>
							{artist?.relatedContent.relatedArtists.items.map((artist) => (
								<Link
									href={`/artists/${artist.id}`}
									className='cursor-pointer'
									key={artist.id}>
									<div className='grid gap-1 hover:bg-elevated rounded p-2 place-content-center'>
										<img
											src={artist.visuals?.avatarImage.sources?.[0]?.url}
											className='w-44 h-44 rounded-full'
										/>
										<p className='font-semibold'>{artist.profile.name}</p>
										<p className='text-sm font-semibold opacity-60'>Artist</p>
									</div>
								</Link>
							))}
						</HorizontalScroller>
					</section>

					<section className='px-8 mt-12 mb-16'>
						<h2 className='text-2xl font-bold mb-4'>Gallery</h2>
						<ArtistGallery
							images={
								artist?.imageContent.gallery.items.map(
									(item) => item.sources?.[0] as any
								) || []
							}
						/>
					</section>
				</>
			)}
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
			<HorizontalScroller>
				{images.map((img, indx) => (
					<div
						key={indx}
						className='relative w-full aspect-square cursor-pointer group px-2'
						onClick={() => openModal(indx)}>
						<img
							src={img.url}
							alt="Singer's Image"
							className='object-cover group-hover:opacity-80 transition fill w-full aspect-square rounded'
						/>
					</div>
				))}
			</HorizontalScroller>

			{open && (
				<div
					className='fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center'
					onClick={() => setOpen(false)}>
					<div className='relative'>
						<img
							src={images[active].url}
							alt='Singer'
							className='object-contain m-auto'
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

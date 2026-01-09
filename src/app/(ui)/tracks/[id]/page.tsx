'use client'

import BrowseCard from '@/components/BrowseCard'
import HorizontalScroller from '@/components/HorizontalScroller'
import { LikeUnlikeButton } from '@/components/LikeUnlikeButton'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import { albumsQuery, tracksQuery } from '@/hooks/queries'
import { IAlbum } from '@/interfaces/albums'
import { IArtist } from '@/interfaces/artist'
import { ITrack } from '@/interfaces/track'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { useMusicPlayer } from '@/store/musicPlayer.store'
import { useQueries } from '@tanstack/react-query'
import { EllipsisIcon, PauseIcon, PlayIcon } from 'lucide-react'
import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useEffect, useState } from 'react'
import TrackNodeContextMenu from '../../components/Library/components/NodeContextMenus/TrackNodeContextMenu'

export default function TrackPage() {
	const { id } = useParams()
	const { setMusic } = useMusicPlayer()
	const [isPlaying, setIsPlaying] = useState(false)

	const { data: liked } = tracksQuery.useLikedSongs()
	const { data: track, isFetching: trackIsFetching } = tracksQuery.useTrack(
		id as string
	)
	const { data: album, isFetching: albumIsFetching } = albumsQuery.useAlbum(
		track?.album.id
	)

	const artists = track?.artists ?? []
	const moreByArtists = useQueries({
		queries: artists?.map((artist) => ({
			queryFn: () => spotifyClientFetch(`/artists/${artist.id}/albums`),
			queryKey: ['spotify', 'artist', 'albums', artist.id],
			enabled: !!artist.id,
		})),
	})

	useEffect(() => {
		if (!track) return
		let timeoutId: NodeJS.Timeout
		if (isPlaying) {
			setMusic(track)
			timeoutId = setTimeout(() => setIsPlaying(false), 3000)
		}
		return () => clearTimeout(timeoutId)
	}, [isPlaying])

	return (
		<div>
			<div className='relative w-full overflow-hidden h-[30rem] pb-[80px]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-50'
					style={{
						backgroundImage: `url(${track?.album.images[0].url})`,
					}}
				/>
				<iframe
					className='absolute  z-10'
					data-testid='embed-iframe'
					src={`https://open.spotify.com/embed/track/${id}`}
					height='100'
					width='100%'
					frameBorder='0'
					allowFullScreen={true}
					style={{
						bottom: '0',
						right: '0',
					}}
					allow='autoplay;'
					loading='lazy'></iframe>
				<div className='absolute bottom-0 left-0 right-0 h-30 bg-linear-to-b from-transparent to-background'></div>

				<section className='group relative z-10 h-full flex items-end px-5 py-10'>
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
									{track?.artists.map((a: IArtist, index) => (
										<Link
											href={`/artists/${a.id}`}
											className="after:content-[','] last:after:content-[''] font-secondary hover:underline"
											key={index}>
											{a.name}
										</Link>
									))}
								</p>
							</SkeletonWrapper>

							<div className='flex items-center gap-4 mt-6'>
								<button
									className='bg-spotify hover:scale-105 cursor-pointer w-12 h-12 rounded-full duration-200 shadow-xl flex items-center justify-center'
									onClick={() => setIsPlaying((old) => !old)}>
									{isPlaying ? (
										<PauseIcon fill='#000' stroke='none' />
									) : (
										<PlayIcon fill='#000' stroke='none' />
									)}
								</button>

								{track && (
									<>
										<LikeUnlikeButton
											track={track}
											isLiked={Boolean(track.likedAt)}
										/>
										<TrackNodeContextMenu item={track as ITrack} dropdown>
											<EllipsisIcon className='cursor-pointer opacity-60 hover:opacity-100 duration-300' />
										</TrackNodeContextMenu>
									</>
								)}
							</div>
						</div>
					</div>
				</section>
			</div>
			<section className='p-5 relative'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-[.3] blur-3xl z-0 h-[10rem]'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}></div>
				<div className='z-10 relative'>
					<SkeletonWrapper isFetching={albumIsFetching} className='w-[30ch]'>
						<h2 className='text-md font-bold mb-4'>
							In the Album{' '}
							<Link
								href={`/albums/${album?.id}`}
								className='text-white! hover:underline'>
								<span className='text-2xl ml-2 font-secondary'>
									{album?.name}
								</span>
							</Link>
						</h2>
					</SkeletonWrapper>
					<div className='rounded-xl'>
						<TracklistTable
							tracks={album?.tracks.items.map((t) => ({
								...t,
								album,
							}))}
							likedSongs={liked ?? []}
							isFetching={albumIsFetching}
						/>
					</div>
				</div>
			</section>

			{moreByArtists.map(
				(query: any, indx: number) =>
					query.data?.items && (
						<section className='p-8' key={indx}>
							<h2 className='text-2xl font-bold mb-4'>
								More by
								<Link
									href={`/artists/${artists?.[indx].id}`}
									className='text-3xl ml-2 font-secondary hover:underline text-white'>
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
					)
			)}
		</div>
	)
}

// export const runtime = 'edge'

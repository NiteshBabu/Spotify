'use client'

import BrowseCard from '@/components/BrowseCard'
import SkeletonWrapper from '@/components/SkeletonWrapper'
import TracklistTable from '@/components/TracklistTable'
import { useAlbum, useTracks } from '@/hooks/useSpotify'
import { ISimpleArtist } from '@/interfaces/artist'
import { parseSpotifyItem } from '@/lib/parseSpotifyItems'
import { spotifyClientFetch } from '@/lib/spotify.client'
import { formatDurationHuman } from '@/utils'
import { useQueries } from '@tanstack/react-query'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function AlbumPage() {
	const { id } = useParams()
	const { data: album, isFetching } = useAlbum(id as string)
	const artists = album?.artists

	const { data: tracks, isFetching: tracksIsFetching } = useTracks(
		album?.tracks.items.map((item) => item.id).join(',')!
	)
	const relatedAlbumsQueries = useQueries({
		queries:
			artists?.map((artist) => ({
				queryFn: async () =>
					await spotifyClientFetch(`/artists/${artist.id}/albums`),
				queryKey: ['spotify', 'album', artist],
				enabled: !!artist.id,
			})) ?? [],
	})

	return (
		<>
			<div className='relative w-full overflow-hidden h-[30rem]'>
				<div
					className='absolute inset-0 bg-cover bg-center brightness-50'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}
				/>
				<div className='absolute bottom-0 left-0 right-0 h-32 bg-linear-to-b from-transparent to-background'></div>

				<section className='relative z-10 h-full flex items-end px-8 py-10 space-y-12'>
					<div className='flex gap-8 items-end'>
						<SkeletonWrapper isFetching={isFetching}>
							<img
								src={album?.images[0].url}
								className='w-60 h-60 rounded'
								alt={album?.name}
							/>
						</SkeletonWrapper>

						<div className='flex flex-col justify-end'>
							<SkeletonWrapper isFetching={isFetching} className='w-[10ch] h-5'>
								<p className='uppercase text-sm font-secondary text-neutral-400'>
									{album?.album_type}
								</p>
							</SkeletonWrapper>

							<SkeletonWrapper
								isFetching={isFetching}
								className='w-[50ch] h-12 mt-2'>
								<h1 className='text-6xl font-bold mt-2 font-secondary'>
									{album?.name}
								</h1>
							</SkeletonWrapper>
							<SkeletonWrapper isFetching={isFetching} className='w-[60ch] h-5 mt-1'>
								<div className='text-lg text-neutral-300'>
									{album?.artists.map((a: ISimpleArtist) => (
										<Link
											href={`/artists/${a.id}`}
											className="after:content-[','] last:after:content-[''] text-lg font-semibold font-secondary"
											key={a.id}>
											{a.name}
										</Link>
									))}{' '}
									• {album?.total_tracks} songs •{' '}
									{formatDurationHuman(
										album?.tracks.items.reduce(
											(totalDuration, track) =>
												totalDuration + track.duration_ms,
											0
										) ?? 0
									)}{' '}
									• {album?.release_date}
								</div>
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
					query.data?.items && (
						<section className='p-8' key={indx}>
							<h2 className='text-2xl font-bold mb-4'>
								More by
								<span className='text-3xl ml-2 font-secondary'>
									{artists?.[indx].name}
								</span>
							</h2>

							<div className='grid grid-flow-col auto-cols-[200px] gap-6 overflow-x-auto'>
								{query.data?.items.map((item: any) => (
									<BrowseCard
										item={{
											...parseSpotifyItem(item),
											subtitle: item.release_date.split('-')[0],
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

export const runtime = "edge"
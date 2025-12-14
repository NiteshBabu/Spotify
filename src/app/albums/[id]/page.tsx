'use client'

import SkeletonWrapper from '@/components/SkeletonWrapper'
import { useAlbum } from '@/hooks/useSpotify'
import { formatDurationHuman } from '@/utils'
import Link from 'next/link'
import { useParams } from 'next/navigation'

export default function AlbumPage() {
	const { id } = useParams()
	const { data: album, isFetching } = useAlbum(id as string)

	return (
		<div>
			<div className='relative w-full  overflow-hidden'>
				<div
					className='absolute inset-0 bg-cover bg-center blur-3xl'
					style={{
						backgroundImage: `url(${album?.images[0].url})`,
					}}
				/>
				<div className='absolute inset-0 bg-black/50 mix-blend-multiply'></div>

				<div className='relative z-10 h-full flex items-end m-10'>
					<div className='flex gap-5 items-end'>
						<img
							src={album?.images[0].url}
							className='w-60 h-60 rounded'
							alt={album?.name}
						/>

						<div>
							<div className='text-neutral-400 text-sm'>Album</div>
							<SkeletonWrapper isFetching={isFetching} className='w-full'>
								<h1 className='text-6xl font-bold text-white mt-1'>
									{album?.name}
								</h1>
							</SkeletonWrapper>
							<div className='mt-2 text-neutral-300'>
								<SkeletonWrapper isFetching={isFetching} className='w-3/4'>
									{album?.artists.map((artist) => artist.name).join(', ')} ·{' '}
									{album?.total_tracks} songs · {album?.release_date} ·{' '}
								</SkeletonWrapper>
								{formatDurationHuman(
									album?.tracks.items.reduce(
										(totalDuration, track) => totalDuration + track.duration_ms,
										0
									)
								)}
							</div>
						</div>
					</div>
				</div>
			</div>
			<div className='mt-10 p-5'>
				{album?.tracks.items.map((track) => (
					<Link
						href={`/tracks/${track.id}`}
						key={track.id}
						className='py-2 flex justify-between border-b border-neutral-800'>
						<div>
							<div className='text-white'>{track.name}</div>
							<div className='text-neutral-400 text-sm'>
								{track.artists.map((artist) => artist.name).join(', ')}
							</div>
						</div>
						<div className='text-neutral-500'>
							{formatDurationHuman(track.duration_ms)}
						</div>
					</Link>
				))}
			</div>
		</div>
	)
}
